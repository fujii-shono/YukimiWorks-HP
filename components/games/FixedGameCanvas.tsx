'use client';

import { useCallback, useEffect, useRef, type PointerEventHandler } from 'react';

const MAX_CANVAS_PIXEL_RATIO = 2;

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

type GameCanvasRenderer = (
  context: CanvasRenderingContext2D,
  viewport: GameCanvasViewport,
  frameTime: number,
) => void;

export function FixedGameCanvas({
  logicalWidth,
  logicalHeight,
  ariaLabel,
  render,
  continuous = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onPointerEnter,
  onPointerLeave,
}: {
  logicalWidth: number;
  logicalHeight: number;
  ariaLabel: string;
  render: GameCanvasRenderer;
  continuous?: boolean;
  onPointerDown?: PointerEventHandler<HTMLCanvasElement>;
  onPointerMove?: PointerEventHandler<HTMLCanvasElement>;
  onPointerUp?: PointerEventHandler<HTMLCanvasElement>;
  onPointerCancel?: PointerEventHandler<HTMLCanvasElement>;
  onPointerEnter?: PointerEventHandler<HTMLCanvasElement>;
  onPointerLeave?: PointerEventHandler<HTMLCanvasElement>;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const aspectRatio = logicalWidth / logicalHeight;
  const viewportFitWidth = `calc(${(aspectRatio * 100).toFixed(4)}dvh - ${(aspectRatio * 48).toFixed(2)}px)`;

  const draw = useCallback((frameTime: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    const pixelRatio = Math.min(MAX_CANVAS_PIXEL_RATIO, Math.max(1, window.devicePixelRatio || 1));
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
    }, frameTime);
  }, [logicalHeight, logicalWidth, render]);

  useEffect(() => {
    let active = true;
    let animationFrame = 0;

    const redraw = () => draw(performance.now());
    const startDrawing = () => {
      if (continuous) {
        const animate = (frameTime: number) => {
          if (!active) return;
          draw(frameTime);
          animationFrame = window.requestAnimationFrame(animate);
        };
        animationFrame = window.requestAnimationFrame(animate);
      } else {
        redraw();
      }
    };

    startDrawing();
    if (!continuous && 'fonts' in document) {
      void document.fonts.ready.then(() => {
        if (active) redraw();
      });
    }
    window.addEventListener('resize', redraw);

    const themeObserver = new MutationObserver(redraw);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-event'],
    });

    return () => {
      active = false;
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', redraw);
      themeObserver.disconnect();
    };
  }, [continuous, draw]);

  return (
    <canvas
      ref={canvasRef}
      className="browser-game-canvas"
      width={logicalWidth}
      height={logicalHeight}
      role="img"
      aria-label={ariaLabel}
      style={{
        aspectRatio: `${logicalWidth} / ${logicalHeight}`,
        width: `min(100%, ${viewportFitWidth})`,
        maxWidth: '100%',
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    />
  );
}
