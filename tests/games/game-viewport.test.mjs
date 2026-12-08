import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [canvasSource, globalStyles] = await Promise.all([
  readFile(new URL('../../components/games/FixedGameCanvas.tsx', import.meta.url), 'utf8'),
  readFile(new URL('../../app/globals.css', import.meta.url), 'utf8'),
]);

test('ゲームCanvasは論理比率を保って表示幅と表示高の両方に収まる', () => {
  assert.match(canvasSource, /const viewportFitWidth = `\$\{\(aspectRatio \* 100\)\.toFixed\(4\)\}dvh`/);
  assert.match(canvasSource, /width: `min\(100%, \$\{viewportFitWidth\}\)`/);
  assert.match(canvasSource, /maxWidth: '100%'/);
});

test('プレイ専用画面はCanvasの横幅上限を解除しない', () => {
  assert.doesNotMatch(globalStyles, /\.browser-game-play-page \.browser-game-canvas\s*\{[^}]*max-width:\s*none/s);
  assert.match(globalStyles, /\.browser-game-play-page\s*\{[^}]*width:\s*100%;/s);
});
