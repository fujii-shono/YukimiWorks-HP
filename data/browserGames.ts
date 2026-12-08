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
  },
];

export function getBrowserGame(id: string) {
  return browserGames.find((game) => game.id === id);
}
