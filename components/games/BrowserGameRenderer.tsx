'use client';

import { useEffect, useState } from 'react';
import { TestGameCanvas } from '@/components/games/TestGameCanvas';
import { SnowBreakoutGame } from '@/components/games/SnowBreakoutGame';
import type { BrowserGame } from '@/data/browserGames';

export function BrowserGameRenderer({ game }: { game: BrowserGame }) {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExpanded(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [expanded]);

  const gameCanvas = game.componentId === 'snow-breakout' ? (
    <SnowBreakoutGame logicalWidth={game.logicalWidth} logicalHeight={game.logicalHeight} />
  ) : (
    <TestGameCanvas logicalWidth={game.logicalWidth} logicalHeight={game.logicalHeight} />
  );

  return (
    <div
      className={`browser-game-player${expanded ? ' is-expanded' : ''}`}
      role={expanded ? 'dialog' : undefined}
      aria-modal={expanded ? 'true' : undefined}
      aria-label={expanded ? `${game.title}の拡大表示` : undefined}
    >
      <button
        type="button"
        className="browser-game-expand-button"
        aria-label={expanded ? '拡大表示を閉じる' : 'ゲームを拡大表示'}
        aria-pressed={expanded}
        onClick={() => setExpanded((current) => !current)}
      >
        {expanded ? '×' : '⛶'}
      </button>
      <div className="browser-game-canvas-shell">{gameCanvas}</div>
    </div>
  );
}
