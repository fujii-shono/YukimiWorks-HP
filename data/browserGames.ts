export type BrowserGameComponentId = 'test-game';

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
