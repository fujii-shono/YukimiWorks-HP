'use client';

import { SnowBreakoutGame } from '@/components/games/SnowBreakoutGame';
import type { BrowserGame } from '@/data/browserGames';

export function BrowserGameRenderer({ game, startFromBoss = false, hardMode = false }: { game: BrowserGame; startFromBoss?: boolean; hardMode?: boolean }) {
  const gameCanvas = (
    <SnowBreakoutGame logicalWidth={game.logicalWidth} logicalHeight={game.logicalHeight} startFromBoss={startFromBoss} hardMode={hardMode} />
  );

  return (
    <div className="browser-game-player">
      <div className="browser-game-canvas-shell">{gameCanvas}</div>
    </div>
  );
}
