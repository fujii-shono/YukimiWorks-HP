'use client';

import { TestGameCanvas } from '@/components/games/TestGameCanvas';
import { SnowBreakoutGame } from '@/components/games/SnowBreakoutGame';
import type { BrowserGame } from '@/data/browserGames';

export function BrowserGameRenderer({ game, startFromBoss = false }: { game: BrowserGame; startFromBoss?: boolean }) {
  const gameCanvas = game.componentId === 'snow-breakout' ? (
    <SnowBreakoutGame logicalWidth={game.logicalWidth} logicalHeight={game.logicalHeight} startFromBoss={startFromBoss} />
  ) : (
    <TestGameCanvas logicalWidth={game.logicalWidth} logicalHeight={game.logicalHeight} />
  );

  return (
    <div className="browser-game-player">
      <div className="browser-game-canvas-shell">{gameCanvas}</div>
    </div>
  );
}
