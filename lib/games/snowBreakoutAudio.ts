const ASSET_BASE = '/game-assets/santa-claus-challenge';

const AUDIO_ASSETS = {
  stage: `${ASSET_BASE}/bgm-stage.wav`,
  hit: `${ASSET_BASE}/se-hit.wav`,
  defeat: `${ASSET_BASE}/se-defeat.wav`,
} as const;

export type SnowBreakoutSoundEffect = 'hit' | 'defeat';
export type SnowBreakoutMusicTrack = 'stage';
type AudioAsset = SnowBreakoutMusicTrack | SnowBreakoutSoundEffect;

const GAIN: Record<AudioAsset, number> = { stage: 0.45, hit: 0.65, defeat: 0.65 };
const MUSIC_START_PHASES: ReadonlySet<string> = new Set([
  'tutorial-one-countdown', 'road-countdown', 'boss-countdown',
  'road-respawn-countdown', 'boss-respawn-countdown',
]);

// Once started, the same music continues through dialogue, respawns and later stage countdowns.
export function getSnowBreakoutMusicTrack(
  phase: string,
  previous: SnowBreakoutMusicTrack | null,
): SnowBreakoutMusicTrack | null {
  if (phase === 'ready' || phase === 'control-select' || phase === 'lost' || phase === 'won') return null;
  if (MUSIC_START_PHASES.has(phase)) return 'stage';
  return previous;
}

type Voice = { source: AudioBufferSourceNode; gain: GainNode };

export class SnowBreakoutAudio {
  private context: AudioContext | null = null;
  private downloads = new Map<AudioAsset, Promise<ArrayBuffer | null>>();
  private buffers = new Map<AudioAsset, AudioBuffer>();
  private decoding = new Set<AudioAsset>();
  private assetFailures = new Map<AudioAsset, number>();
  private retryAt = new Map<AudioAsset, number>();
  private desiredTrack: SnowBreakoutMusicTrack | null = null;
  private musicVoice: Voice | null = null;
  private musicOffset = 0;
  private musicStartedAt = 0;
  private paused = false;
  private disposed = false;
  private priming = false;
  private primed = false;
  private nextResumeAttempt = 0;
  private effects = new Set<Voice>();
  private lastEffectAt = new Map<SnowBreakoutSoundEffect, number>();
  private readonly abortController = new AbortController();

  preload() {
    if (this.disposed) return;
    for (const asset of Object.keys(AUDIO_ASSETS) as AudioAsset[]) {
      if (this.downloads.has(asset) || this.buffers.has(asset) ||
          (this.assetFailures.get(asset) ?? 0) >= 3 ||
          Date.now() < (this.retryAt.get(asset) ?? 0)) continue;
      this.downloads.set(asset, fetch(AUDIO_ASSETS[asset], { signal: this.abortController.signal })
        .then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.arrayBuffer();
        })
        .catch((error: unknown) => {
          this.noteAssetFailure(asset);
          if (!this.disposed) console.warn('ゲーム音声の読み込みに失敗しました:', asset, error);
          return null;
        }));
    }
  }

  private noteAssetFailure(asset: AudioAsset) {
    this.downloads.delete(asset);
    const attempts = (this.assetFailures.get(asset) ?? 0) + 1;
    this.assetFailures.set(asset, attempts);
    this.retryAt.set(asset, Date.now() + 1_000 * attempts);
  }

  // This is called directly in pointer handlers so mobile autoplay restrictions do not delay music.
  unlock() {
    if (this.disposed) return;
    if (!this.context) {
      const AudioContextClass = window.AudioContext ??
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      try {
        this.context = new AudioContextClass();
        this.context.onstatechange = () => this.reconcileMusic();
      } catch {
        return; // Audio is optional; keep the game playable on unsupported devices.
      }
    }
    const context = this.context;
    // One silent frame, started directly from the gesture, primes WebKit without
    // playing the music before the countdown. A stopped/interrupted context
    // remains eligible for another gesture-driven resume.
    if (!this.primed && !this.priming && context.state !== 'closed') {
      try {
        const silence = context.createBufferSource();
        silence.buffer = context.createBuffer(1, 1, context.sampleRate);
        silence.connect(context.destination);
        this.priming = true;
        silence.onended = () => {
          silence.disconnect();
          this.priming = false;
          this.primed = true;
        };
        silence.start();
      } catch {
        this.priming = false;
      }
    }
    this.resumeContext(context, true);
    this.loadAudioAssets(context);
    this.reconcileMusic();
  }

  private resumeContext(context: AudioContext, fromGesture = false) {
    if (context.state === 'running' || context.state === 'closed') return;
    // A browser can interrupt a previously unlocked context during the normal
    // tutorial dialogue, long before the first countdown. Recover from the
    // actual countdown without requiring the player to click the canvas again.
    if (!fromGesture && Date.now() < this.nextResumeAttempt) return;
    this.nextResumeAttempt = Date.now() + 1_000;
    try {
      void context.resume().then(() => this.reconcileMusic()).catch(() => {
        // Autoplay may still need a gesture; the next click bypasses the retry timer.
      });
    } catch {
      // Some implementations throw synchronously during an audio interruption.
    }
  }

  private loadAudioAssets(context: AudioContext) {
    this.preload();
    for (const asset of Object.keys(AUDIO_ASSETS) as AudioAsset[]) {
      if (this.buffers.has(asset) || this.decoding.has(asset)) continue;
      const download = this.downloads.get(asset);
      if (!download) continue;
      this.decoding.add(asset);
      void download.then(async (data) => {
        if (!data || this.disposed || context.state === 'closed') return;
        try {
          const buffer = await context.decodeAudioData(data);
          if (this.disposed) return;
          this.buffers.set(asset, buffer);
          this.assetFailures.delete(asset);
          this.retryAt.delete(asset);
          this.reconcileMusic();
        } catch (error) {
          this.noteAssetFailure(asset);
          if (!this.disposed) console.warn('ゲーム音声のデコードに失敗しました:', asset, error);
        }
      }).finally(() => this.decoding.delete(asset));
    }
  }

  syncMusic(track: SnowBreakoutMusicTrack | null, paused: boolean) {
    if (this.disposed) return;
    if (track !== this.desiredTrack) {
      this.stopMusic(false);
      this.musicOffset = 0;
      this.desiredTrack = track;
    }
    if (paused && !this.paused) {
      this.stopMusic(true);
      this.stopEffects();
    }
    this.paused = paused;
    // Recover transient asset failures even when a mouse player has no reason to click again.
    if (track && !paused && this.context && this.context.state !== 'closed') {
      this.resumeContext(this.context);
      if (this.buffers.size < Object.keys(AUDIO_ASSETS).length) this.loadAudioAssets(this.context);
    }
    this.reconcileMusic();
  }

  private createVoice(asset: AudioAsset, buffer: AudioBuffer): Voice | null {
    const context = this.context;
    if (!context || context.state !== 'running') return null;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffer;
    gain.gain.value = GAIN[asset];
    source.connect(gain);
    gain.connect(context.destination);
    return { source, gain };
  }

  private releaseVoice(voice: Voice) {
    voice.source.disconnect();
    voice.gain.disconnect();
  }

  private stopMusic(preserveOffset: boolean) {
    const voice = this.musicVoice;
    if (!voice) return;
    if (preserveOffset && this.context && voice.source.buffer) {
      this.musicOffset = (this.musicOffset + this.context.currentTime - this.musicStartedAt) %
        voice.source.buffer.duration;
    }
    this.musicVoice = null;
    voice.source.onended = null;
    voice.source.stop();
    this.releaseVoice(voice);
  }

  private reconcileMusic() {
    if (this.disposed || this.paused || this.musicVoice || !this.desiredTrack ||
        this.context?.state !== 'running') return;
    const buffer = this.buffers.get(this.desiredTrack);
    if (!buffer) return;
    const voice = this.createVoice(this.desiredTrack, buffer);
    if (!voice) return;
    voice.source.loop = true;
    voice.source.loopStart = 0;
    voice.source.loopEnd = buffer.duration;
    this.musicStartedAt = this.context.currentTime;
    voice.source.start(0, this.musicOffset % buffer.duration);
    this.musicVoice = voice;
  }

  playEffects(effects: readonly SnowBreakoutSoundEffect[]) {
    if (this.paused || this.disposed || this.context?.state !== 'running') return;
    // Coalesce simultaneous collisions; a killing hit can still emit both distinct SEs.
    for (const effect of new Set(effects)) {
      const now = this.context.currentTime;
      if (now - (this.lastEffectAt.get(effect) ?? -Infinity) < 0.035) continue;
      const buffer = this.buffers.get(effect);
      if (!buffer) continue;
      const voice = this.createVoice(effect, buffer);
      if (!voice) continue;
      this.lastEffectAt.set(effect, now);
      this.effects.add(voice);
      voice.source.onended = () => {
        this.effects.delete(voice);
        this.releaseVoice(voice);
      };
      voice.source.start();
    }
  }

  private stopEffects() {
    for (const voice of this.effects) {
      voice.source.onended = null;
      voice.source.stop();
      this.releaseVoice(voice);
    }
    this.effects.clear();
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.abortController.abort();
    this.stopMusic(false);
    this.stopEffects();
    if (this.context) {
      this.context.onstatechange = null;
      if (this.context.state !== 'closed') {
        void this.context.close().catch(() => {
          // The context may have been closed by the browser while leaving the page.
        });
      }
      this.context = null;
    }
  }
}
