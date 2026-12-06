'use client';

import { useCallback } from 'react';
import { FixedGameCanvas, type GameCanvasViewport } from '@/components/games/FixedGameCanvas';

export function TestGameCanvas({ logicalWidth, logicalHeight }: { logicalWidth: number; logicalHeight: number }) {
  const render = useCallback((context: CanvasRenderingContext2D, viewport: GameCanvasViewport) => {
    context.fillStyle = viewport.colors.surface;
    context.fillRect(0, 0, viewport.width, viewport.height);

    context.strokeStyle = viewport.colors.border;
    context.lineWidth = 4;
    context.strokeRect(2, 2, viewport.width - 4, viewport.height - 4);

    context.fillStyle = viewport.colors.accent;
    context.font = `48px ${viewport.fontFamily}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText('こんにちは', viewport.width / 2, viewport.height / 2);
  }, []);

  return (
    <FixedGameCanvas
      logicalWidth={logicalWidth}
      logicalHeight={logicalHeight}
      ariaLabel="ドット文字で「こんにちは」と描画したテストゲーム"
      render={render}
    />
  );
}
