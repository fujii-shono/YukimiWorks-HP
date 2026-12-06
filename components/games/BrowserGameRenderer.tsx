import { TestGameCanvas } from '@/components/games/TestGameCanvas';
import type { BrowserGame } from '@/data/browserGames';

export function BrowserGameRenderer({ game }: { game: BrowserGame }) {
  switch (game.componentId) {
    case 'test-game':
      return <TestGameCanvas logicalWidth={game.logicalWidth} logicalHeight={game.logicalHeight} />;
  }
}
