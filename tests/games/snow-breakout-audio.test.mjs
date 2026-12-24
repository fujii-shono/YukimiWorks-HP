import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SnowBreakoutAudio, getSnowBreakoutMusicTrack } from '../../lib/games/snowBreakoutAudio.ts';

const assetBase = new URL('../../public/game-assets/santa-claus-challenge/', import.meta.url);
const gameSource = await readFile(new URL('../../components/games/SnowBreakoutGame.tsx', import.meta.url), 'utf8');
const css = await readFile(new URL('../../app/globals.css', import.meta.url), 'utf8');

test('the tutorial remains silent until the first countdown; it keeps the same loop through all later stages', () => {
  let track = null;
  for (const phase of ['ready', 'control-select', 'tutorial-one-character-spawn', 'tutorial-one-dialogue', 'tutorial-one-block-spawn']) {
    track = getSnowBreakoutMusicTrack(phase, track);
    assert.equal(track, null, phase);
  }
  for (const phase of ['tutorial-one-countdown', 'tutorial-one-playing', 'tutorial-one-complete', 'tutorial-two-intro', 'tutorial-two-playing', 'tutorial-three-survival', 'road-countdown', 'road-playing', 'road-respawn-countdown', 'boss-intro', 'boss-block-spawn', 'boss-countdown', 'boss-playing', 'boss-respawn-countdown', 'boss-defeated', 'boss-exit']) {
    track = getSnowBreakoutMusicTrack(phase, track);
    assert.equal(track, 'stage', phase);
  }
  assert.equal(getSnowBreakoutMusicTrack('won', track), null);
});

test('hard mode and isolated boss start on their countdown; game over stops and retry restarts', () => {
  assert.equal(getSnowBreakoutMusicTrack('ready', null), null);
  assert.equal(getSnowBreakoutMusicTrack('control-select', null), null);
  assert.equal(getSnowBreakoutMusicTrack('road-countdown', null), 'stage');
  assert.equal(getSnowBreakoutMusicTrack('boss-intro', null), null);
  assert.equal(getSnowBreakoutMusicTrack('boss-countdown', null), 'stage');
  assert.equal(getSnowBreakoutMusicTrack('lost', 'stage'), null);
  assert.equal(getSnowBreakoutMusicTrack('road-respawn-countdown', null), 'stage');
  assert.equal(getSnowBreakoutMusicTrack('boss-respawn-countdown', null), 'stage');
});

test('the actual collision paths emit hit and enemy/boss defeat events; scripted removals do not', () => {
  assert.match(gameSource, /const previousHitPoints = enemy\.hitPoints;\s*state\.audioEvents\.push\('hit'\)/);
  assert.match(gameSource, /if \(previousHitPoints > 0 && enemy\.hitPoints === 0\) \{\s*state\.audioEvents\.push\('defeat'\)/);
  assert.match(gameSource, /function damageBoss[\s\S]*?if \(state\.bossBarrierActive\) return;\s*state\.audioEvents\.push\('hit'\)[\s\S]*?if \(state\.bossHp <= 0\) \{\s*state\.audioEvents\.push\('defeat'\)/);
  assert.match(gameSource, /function damageRoadEnemy[\s\S]*?if \(enemy\.gone \|\| enemy\.defeatedAt !== null\) return false;\s*state\.audioEvents\.push\('hit'\)[\s\S]*?if \(enemy\.hitPoints > 0\) return false;\s*state\.audioEvents\.push\('defeat'\)/);
  assert.match(gameSource, /state\.audioEvents\.push\('hit'\);\s*const damage = getReflectedMagicBlockDamage/);
  assert.match(gameSource, /state\.audioEvents\.push\('hit'\);\s*if \(block\.kind === 'star' && ball\.golden\)/);
  assert.equal((gameSource.match(/\.audioEvents\.push\('defeat'\)/g) ?? []).length, 3);
  assert.match(gameSource, /audioRef\.current\?\.playEffects\(state\.audioEvents\);\s*state\.audioEvents\.length = 0;/);
  assert.match(gameSource, /event\.type === 'pointerup'\) handleAudioActivation\(\)/);
  assert.match(gameSource, /onClick=\{handleAudioActivation\}/);
  assert.match(gameSource, /onTouchEnd=\{handleAudioActivation\}/);
  assert.match(gameSource, /handleAudioActivation = useCallback\(\(\) => \{[\s\S]*?audio\.unlock\(\);/);
});

test('initial play canvas has its dark stage gradient before the client draw', () => {
  assert.match(css, /\.browser-game-play-page \.browser-game-canvas \{\s*background: linear-gradient\(to bottom, #181941 0%, #29295f 50%, #4a3f7c 100%\);/);
});

test('WAV files use approved duration and standard PCM headers', async () => {
  const files = [
    ['bgm-stage.wav', 2, 60],
    ['se-hit.wav', 1, 0.20],
    ['se-defeat.wav', 1, 40005 / 44100],
  ];
  for (const [name, channels, seconds] of files) {
    const bytes = await readFile(new URL(name, assetBase));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WAVE');
    assert.equal(bytes.readUInt16LE(20), 1);
    assert.equal(bytes.readUInt16LE(22), channels);
    assert.equal(bytes.readUInt32LE(24), 44100);
    assert.equal(bytes.readUInt16LE(34), 16);
    assert.equal(bytes.readUInt32LE(40) / (44100 * channels * 2), seconds);
  }
});

test('Web Audio starts only after unlock, loops once, pauses/resumes at offset, coalesces effects, and disposes', async () => {
  const previousWindow = globalThis.window;
  const previousFetch = globalThis.fetch;
  const instances = [];
  let stageDecodeFailures = 0;
  class FakeAudioContext {
    state = 'suspended';
    currentTime = 0;
    sampleRate = 44100;
    destination = {};
    sources = [];
    onstatechange = null;
    constructor() { instances.push(this); }
    resume() { this.state = 'running'; this.onstatechange?.(); return Promise.resolve(); }
    close() { this.state = 'closed'; return Promise.resolve(); }
    decodeAudioData(data) {
      const duration = new Uint8Array(data)[0];
      if (duration === 60 && stageDecodeFailures > 0) {
        stageDecodeFailures -= 1;
        return Promise.reject(new Error('temporary decode failure'));
      }
      return Promise.resolve({ duration });
    }
    createGain() { return { gain: { value: 1 }, connect() {}, disconnect() {} }; }
    createBuffer(channels, frames, sampleRate) { return { duration: frames / sampleRate }; }
    createBufferSource() {
      const node = {
        buffer: null, loop: false, loopStart: 0, loopEnd: 0, onended: null,
        starts: [], stopped: false,
        connect() {}, disconnect() {},
        start(...args) { this.starts.push(args); if (this.buffer?.duration < 0.001) queueMicrotask(() => this.onended?.()); },
        stop() { this.stopped = true; },
      };
      this.sources.push(node);
      return node;
    }
  }
  globalThis.window = { AudioContext: FakeAudioContext };
  globalThis.fetch = async (url) => ({
    ok: true,
    arrayBuffer: async () => Uint8Array.of(url.endsWith('bgm-stage.wav') ? 60 : 1).buffer,
  });
  const audio = new SnowBreakoutAudio();
  const settle = () => new Promise((resolve) => setImmediate(resolve));
  try {
    audio.preload();
    await settle();
    assert.equal(instances.length, 0);
    audio.unlock();
    await settle();
    const context = instances[0];
    assert.equal(context.sources.length, 1);
    assert.ok(context.sources[0].buffer.duration < 0.001, 'only silent priming before countdown');
    const audible = () => context.sources.filter(source => source.buffer.duration >= 0.001);
    // Normal mode has a character entrance and dialogue between the last
    // gesture and countdown. Simulate an OS/browser interruption in that gap.
    context.state = 'suspended';
    const actualNow = Date.now;
    Date.now = () => actualNow() + 10_000;
    try {
      audio.syncMusic(null, false);
      assert.equal(context.state, 'suspended', 'silent tutorial does not restart audio');
      audio.syncMusic('stage', false);
      assert.equal(context.state, 'running', 'countdown resumes previously unlocked audio without another click');
    } finally {
      Date.now = actualNow;
    }
    audio.syncMusic('stage', false);
    assert.equal(audible().length, 1);
    assert.equal(audible()[0].loop, true);
    assert.equal(audible()[0].loopEnd, 60);
    assert.deepEqual(audible()[0].starts, [[0, 0]]);
    context.currentTime = 12;
    audio.syncMusic('stage', true);
    assert.equal(audible()[0].stopped, true);
    audio.playEffects(['hit']);
    assert.equal(audible().length, 1);
    audio.syncMusic('stage', false);
    assert.deepEqual(audible()[1].starts, [[0, 12]]);
    audio.playEffects(['hit', 'hit', 'defeat']);
    audio.playEffects(['hit']);
    assert.equal(audible().length, 4);
    audio.syncMusic(null, false);
    assert.equal(audible()[1].stopped, true);
    audio.dispose();
    assert.equal(audible()[2].stopped, true);
    assert.equal(audible()[3].stopped, true);
    assert.equal(context.state, 'closed');

    // A cursor player can keep playing without another pointer gesture after a
    // failed download or decode; recovery requires only subsequent render frames.
    const originalNow = Date.now;
    const originalWarn = console.warn;
    let wallClock = 1_000;
    let stageRequests = 0;
    stageDecodeFailures = 1;
    const recoveringAudio = new SnowBreakoutAudio();
    Date.now = () => wallClock;
    console.warn = () => {};
    globalThis.fetch = async (url) => {
      const isStage = url.endsWith('bgm-stage.wav');
      if (isStage && ++stageRequests === 1) return { ok: false, status: 503 };
      return { ok: true, arrayBuffer: async () => Uint8Array.of(isStage ? 60 : 1).buffer };
    };
    try {
      recoveringAudio.preload();
      await settle();
      recoveringAudio.unlock();
      recoveringAudio.syncMusic('stage', false);
      await settle();
      const recoveringContext = instances[1];
      assert.equal(recoveringContext.sources.filter(s => s.loop).length, 0);
      wallClock += 1_001;
      recoveringAudio.syncMusic('stage', false);
      await settle();
      assert.equal(recoveringContext.sources.filter(s => s.loop).length, 0);
      wallClock += 2_001;
      recoveringAudio.syncMusic('stage', false);
      await settle();
      assert.equal(stageRequests, 3);
      assert.equal(recoveringContext.sources.filter(s => s.loop).length, 1);
    } finally {
      recoveringAudio.dispose();
      Date.now = originalNow;
      console.warn = originalWarn;
    }
  } finally {
    audio.dispose();
    globalThis.window = previousWindow;
    globalThis.fetch = previousFetch;
  }
});
