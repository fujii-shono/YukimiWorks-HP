export type BrowserGameComponentId = 'test-game' | 'snow-breakout';

export type BrowserGame = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  componentId: BrowserGameComponentId;
  logicalWidth: number;
  logicalHeight: number;
};

export const browserGames: BrowserGame[] = [
  {
    id: 'snow-breakout',
    title: '雪夜のブロック崩し',
    description: 'スワイプでバーを動かし、強化ボールを使ってボスを倒すスマートフォン向けのブロック崩しです。',
    tags: ['Canvas', 'ブロック崩し'],
    componentId: 'snow-breakout',
    logicalWidth: 540,
    logicalHeight: 800,
  },
  {
    id: 'test-game',
    title: 'テストゲーム',
    description: 'Canvasの固定座標とドット文字の描画を確認するためのテストです。',
    tags: ['Canvas', 'テスト'],
    componentId: 'test-game',
    logicalWidth: 640,
    logicalHeight: 360,
  },
];

export function getBrowserGame(id: string) {
  return browserGames.find((game) => game.id === id);
}
