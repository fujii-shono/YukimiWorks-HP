import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SnowBreakoutAudio, getSnowBreakoutMusicTrack } from '../../lib/games/snowBreakoutAudio.ts';

const assetBase = new URL('../../public/game-assets/santa-claus-challenge/', import.meta.url);
const gameSource = await readFile(new URL('../../components/games/SnowBreakoutGame.tsx', import.meta.url), 'utf8');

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
  assert.match(gameSource, /event\.type === 'pointerup'\) audioRef\.current\?\.unlock\(\)/);
  assert.match(gameSource, /onClick=\{handleAudioActivation\}/);
  assert.match(gameSource, /onTouchEnd=\{handleAudioActivation\}/);
  assert.match(gameSource, /handleAudioActivation = useCallback\(\(\) => audioRef\.current\?\.unlock\(\), \[\]\)/);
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
  class FakeAudioContext {
    state = 'suspended';
    currentTime = 0;
    destination = {};
    sources = [];
    onstatechange = null;
    constructor() { instances.push(this); }
    resume() { this.state = 'running'; this.onstatechange?.(); return Promise.resolve(); }
    close() { this.state = 'closed'; return Promise.resolve(); }
    decodeAudioData(data) { return Promise.resolve({ duration: new Uint8Array(data)[0] }); }
    createGain() { return { gain: { value: 1 }, connect() {}, disconnect() {} }; }
    createBufferSource() {
      const node = {
        buffer: null, loop: false, loopStart: 0, loopEnd: 0, onended: null,
        starts: [], stopped: false,
        connect() {}, disconnect() {},
        start(...args) { this.starts.push(args); },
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
    assert.equal(context.sources.length, 0);
    audio.syncMusic('stage', false);
    audio.syncMusic('stage', false);
    assert.equal(context.sources.length, 1);
    assert.equal(context.sources[0].loop, true);
    assert.equal(context.sources[0].loopEnd, 60);
    assert.deepEqual(context.sources[0].starts, [[0, 0]]);
    context.currentTime = 12;
    audio.syncMusic('stage', true);
    assert.equal(context.sources[0].stopped, true);
    audio.playEffects(['hit']);
    assert.equal(context.sources.length, 1);
    audio.syncMusic('stage', false);
    assert.deepEqual(context.sources[1].starts, [[0, 12]]);
    audio.playEffects(['hit', 'hit', 'defeat']);
    audio.playEffects(['hit']);
    assert.equal(context.sources.length, 4);
    audio.syncMusic(null, false);
    assert.equal(context.sources[1].stopped, true);
    audio.dispose();
    assert.equal(context.sources[2].stopped, true);
    assert.equal(context.sources[3].stopped, true);
    assert.equal(context.state, 'closed');
  } finally {
    audio.dispose();
    globalThis.window = previousWindow;
    globalThis.fetch = previousFetch;
  }
});
