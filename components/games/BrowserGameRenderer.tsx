'use client';

import { SnowBreakoutGame } from '@/components/games/SnowBreakoutGame';
import type { BrowserGame } from '@/data/browserGames';

export function BrowserGameRenderer({ game, startFromBoss = false }: { game: BrowserGame; startFromBoss?: boolean }) {
  const gameCanvas = (
    <SnowBreakoutGame logicalWidth={game.logicalWidth} logicalHeight={game.logicalHeight} startFromBoss={startFromBoss} />
  );

  return (
    <div className="browser-game-player">
      <div className="browser-game-canvas-shell">{gameCanvas}</div>
    </div>
  );
}
