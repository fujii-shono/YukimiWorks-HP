import { isCircleTestModeEnabled } from './themeConfig.ts';

export type BrowserGameComponentId = 'snow-breakout';

export type BrowserGame = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  thumbnail: string;
  ogImage: string;
  componentId: BrowserGameComponentId;
  logicalWidth: number;
  logicalHeight: number;
  publishedAt: string;
};

export const browserGames: BrowserGame[] = [
  {
    id: 'snow-breakout',
    title: 'サンタ・クレースの挑戦',
    description: 'サンタ・クレースと一緒に遊ぶ、スマートフォン対応のブロック崩しです。',
    tags: ['Canvas', 'ブロック崩し'],
    thumbnail: '/game-assets/santa-claus-challenge/thumbnail.png',
    ogImage: '/game-assets/santa-claus-challenge/og-image.png',
    componentId: 'snow-breakout',
    logicalWidth: 540,
    logicalHeight: 800,
    publishedAt: '2026-12-24T18:00:00+09:00',
  },
];

export function getBrowserGame(id: string) {
  return browserGames.find((game) => game.id === id);
}

export function isBrowserGameVisible(game: BrowserGame, now = new Date(), circleTestMode = isCircleTestModeEnabled()) {
  if (circleTestMode) return true;
  const publishedAt = new Date(game.publishedAt);
  if (Number.isNaN(publishedAt.getTime())) throw new Error(`ブラウザゲームの公開日時が不正です: ${game.id}`);
  return publishedAt.getTime() <= now.getTime();
}

export function getVisibleBrowserGames(now = new Date(), circleTestMode = isCircleTestModeEnabled()) {
  return browserGames.filter((game) => isBrowserGameVisible(game, now, circleTestMode));
}

export function getVisibleBrowserGame(id: string, now = new Date(), circleTestMode = isCircleTestModeEnabled()) {
  const game = getBrowserGame(id);
  return game && isBrowserGameVisible(game, now, circleTestMode) ? game : undefined;
}
