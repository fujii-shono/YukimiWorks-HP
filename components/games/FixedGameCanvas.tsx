'use client';

import { useCallback, useEffect, useRef } from 'react';

export type GameCanvasViewport = {
  width: number;
  height: number;
  fontFamily: string;
  colors: {
    background: string;
    surface: string;
    text: string;
    accent: string;
    border: string;
  };
};

type GameCanvasRenderer = (context: CanvasRenderingContext2D, viewport: GameCanvasViewport) => void;

export function FixedGameCanvas({
  logicalWidth,
  logicalHeight,
  ariaLabel,
  render,
}: {
  logicalWidth: number;
  logicalHeight: number;
  ariaLabel: string;
  render: GameCanvasRenderer;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    const pixelRatio = Math.max(1, window.devicePixelRatio || 1);
    const bufferWidth = Math.round(logicalWidth * pixelRatio);
    const bufferHeight = Math.round(logicalHeight * pixelRatio);

    if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
      canvas.width = bufferWidth;
      canvas.height = bufferHeight;
    }

    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, logicalWidth, logicalHeight);

    const styles = getComputedStyle(canvas);
    render(context, {
      width: logicalWidth,
      height: logicalHeight,
      fontFamily: styles.fontFamily,
      colors: {
        background: styles.getPropertyValue('--site-bg').trim(),
        surface: styles.getPropertyValue('--site-surface').trim(),
        text: styles.getPropertyValue('--site-text').trim(),
        accent: styles.getPropertyValue('--site-accent').trim(),
        border: styles.getPropertyValue('--site-border').trim(),
      },
    });
  }, [logicalHeight, logicalWidth, render]);

  useEffect(() => {
    let active = true;
    const drawWhenReady = async () => {
      if ('fonts' in document) await document.fonts.ready;
      if (active) draw();
    };

    void drawWhenReady();
    window.addEventListener('resize', draw);

    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-event'],
    });

    return () => {
      active = false;
      window.removeEventListener('resize', draw);
      themeObserver.disconnect();
    };
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      className="browser-game-canvas"
      width={logicalWidth}
      height={logicalHeight}
      role="img"
      aria-label={ariaLabel}
    />
  );
}
