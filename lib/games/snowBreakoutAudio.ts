const ASSET_BASE = '/game-assets/santa-claus-challenge';

const EFFECT_ASSETS = {
  hit: `${ASSET_BASE}/se-hit.wav`, defeat: `${ASSET_BASE}/se-defeat.wav`,
  bounce: `${ASSET_BASE}/se-bounce.wav`, launch: `${ASSET_BASE}/se-launch.wav`,
  playerDamage: `${ASSET_BASE}/se-player-damage.wav`, countdown: `${ASSET_BASE}/se-countdown.wav`,
  powerup: `${ASSET_BASE}/se-powerup.wav`, magicShot: `${ASSET_BASE}/se-magic-shot.wav`,
  specialAttack: `${ASSET_BASE}/se-special-attack.wav`, star: `${ASSET_BASE}/se-star-piin.wav`,
  clearEffect: `${ASSET_BASE}/se-clear.wav`, gameover: `${ASSET_BASE}/se-gameover.wav`,
} as const;

export type SnowBreakoutSoundEffect = keyof typeof EFFECT_ASSETS;
export type SnowBreakoutMusicTrack = 'stage' | 'boss' | 'clear';
type AudioAsset = SnowBreakoutMusicTrack | SnowBreakoutSoundEffect;

// Existing Christmas BGM remains on disk. Only configured, approved music URLs load.
export const SNOW_BREAKOUT_MUSIC_ASSETS: Partial<Record<SnowBreakoutMusicTrack, string>> = {};
const GAIN: Record<AudioAsset, number> = {
  stage: 0.45, boss: 0.45, clear: 0.45, hit: 0.65, defeat: 0.65,
  bounce: 0.46, launch: 0.51, playerDamage: 0.55, countdown: 0.5,
  powerup: 0.55, magicShot: 0.40, specialAttack: 0.49, star: 0.52,
  clearEffect: 0.64, gameover: 0.58,
};
const STAGE_START_PHASES: ReadonlySet<string> = new Set([
  'tutorial-one-countdown', 'road-countdown', 'road-respawn-countdown',
]);
const BOSS_START_PHASES: ReadonlySet<string> = new Set(['boss-countdown', 'boss-respawn-countdown']);
const COUNTDOWN_PHASES: ReadonlySet<string> = new Set([...STAGE_START_PHASES, ...BOSS_START_PHASES]);

export function getSnowBreakoutMusicTrack(phase: string, previous: SnowBreakoutMusicTrack | null): SnowBreakoutMusicTrack | null {
  if (phase === 'ready' || phase === 'control-select' || phase === 'lost' || phase === 'boss-intro' || phase === 'boss-block-spawn') return null;
  if (phase === 'won') return 'clear';
  if (STAGE_START_PHASES.has(phase)) return 'stage';
  if (BOSS_START_PHASES.has(phase)) return 'boss';
  return previous;
}

export type SnowBreakoutSoundFrame = { phase: string; countdownUntil: number; number: number };
// Each displayed 3/2/1 tick, launch and result transition emits only once.
export function getSnowBreakoutFrameSounds(phase: string, countdownUntil: number, frameTime: number, previous: SnowBreakoutSoundFrame | null): { next: SnowBreakoutSoundFrame; effects: SnowBreakoutSoundEffect[] } {
  const number = COUNTDOWN_PHASES.has(phase) ? Math.max(1, Math.ceil((countdownUntil - frameTime) / 1000)) : 0;
  const effects: SnowBreakoutSoundEffect[] = [];
  if (number > 0 && (previous?.phase !== phase || previous.countdownUntil !== countdownUntil || previous.number !== number)) effects.push('countdown');
  if (previous && COUNTDOWN_PHASES.has(previous.phase) && phase.endsWith('-playing')) effects.push('launch');
  if (phase !== previous?.phase && phase === 'won') effects.push('clearEffect');
  if (phase !== previous?.phase && phase === 'lost') effects.push('gameover');
  return { next: { phase, countdownUntil, number }, effects };
}

type Voice = { source: AudioBufferSourceNode; gain: GainNode };

export class SnowBreakoutAudio {
  private context: AudioContext | null = null;
  private readonly assets: Partial<Record<AudioAsset, string>>;
  constructor(musicAssets: Partial<Record<SnowBreakoutMusicTrack, string>> = SNOW_BREAKOUT_MUSIC_ASSETS) {
    this.assets = { ...EFFECT_ASSETS, ...musicAssets };
  }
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
    for (const asset of Object.keys(this.assets) as AudioAsset[]) {
      if (this.downloads.has(asset) || this.buffers.has(asset) ||
          (this.assetFailures.get(asset) ?? 0) >= 3 ||
          Date.now() < (this.retryAt.get(asset) ?? 0)) continue;
      this.downloads.set(asset, fetch(this.assets[asset]!, { signal: this.abortController.signal })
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
    for (const asset of Object.keys(this.assets) as AudioAsset[]) {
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
    if (!paused && this.context && this.context.state !== 'closed') {
      this.resumeContext(this.context);
      if (this.buffers.size < Object.keys(this.assets).length) this.loadAudioAssets(this.context);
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
      if (now - (this.lastEffectAt.get(effect) ?? -Infinity) < (effect === 'specialAttack' ? 0.17 : effect === 'star' ? 0.12 : 0.035)) continue;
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
