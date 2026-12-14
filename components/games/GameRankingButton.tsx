'use client';

import { useState } from 'react';
import { SnowBreakoutRankingDialog } from '@/components/games/SnowBreakoutRankingDialog';

export function GameRankingButton({ componentId }: { componentId: string }) {
  const [open, setOpen] = useState(false);

  if (componentId !== 'snow-breakout') return null;

  return (
    <>
      <button type="button" className="pixel-button browser-game-ranking-button" onClick={() => setOpen(true)}>
        ランキング
      </button>
      {open ? <SnowBreakoutRankingDialog onClose={() => setOpen(false)} /> : null}
    </>
  );
}
