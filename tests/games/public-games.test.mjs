import test from 'node:test';
import assert from 'node:assert/strict';
import { browserGames, getBrowserGame } from '../../data/browserGames.ts';
import { staticSiteMapSections } from '../../data/siteMap.ts';

test('公開ゲームはサンタ・クレースの挑戦だけに限定する', () => {
  assert.deepEqual(browserGames.map((game) => game.id), ['snow-breakout']);
  assert.equal(getBrowserGame('test-game'), undefined);
});

test('サイトマップに初期検証用ゲームを含めない', () => {
  const hrefs = staticSiteMapSections.flatMap((section) => section.links.map((link) => link.href));

  assert.ok(hrefs.includes('/games/snow-breakout'));
  assert.ok(!hrefs.includes('/games/test-game'));
});
