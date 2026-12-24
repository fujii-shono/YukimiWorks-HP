import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BrowserGameRenderer } from '@/components/games/BrowserGameRenderer';
import { SnowBreakoutHardModeGate } from '@/components/games/SnowBreakoutHardModeAccess';
import { getVisibleBrowserGame } from '@/data/browserGames';
import { isCircleTestModeEnabled } from '@/data/themeConfig';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const game = getVisibleBrowserGame(id);
  if (!game) return {};

  return {
    title: `${game.title}をプレイ | 溶けたアイス`,
    description: game.description,
    alternates: { canonical: `/games/${game.id}` },
    openGraph: {
      title: `${game.title} | 溶けたアイス`,
      description: game.description,
      images: [{ url: game.ogImage, width: 1200, height: 630, alt: `${game.title}のサムネイル` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${game.title} | 溶けたアイス`,
      description: game.description,
      images: [game.ogImage],
    },
  };
}

export default async function BrowserGamePlayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ start?: string | string[]; mode?: string | string[] }>;
}) {
  const { id } = await params;
  const { start, mode } = await searchParams;
  const game = getVisibleBrowserGame(id);
  if (!game) notFound();
  if (game.componentId === 'snow-breakout' && start === 'boss' && !isCircleTestModeEnabled()) notFound();
  const startFromBoss = game.componentId === 'snow-breakout' && start === 'boss';
  const hardMode = game.componentId === 'snow-breakout' && mode === 'hard';

  return (
    <main className="browser-game-play-page">
      {hardMode ? (
        <SnowBreakoutHardModeGate testMode={isCircleTestModeEnabled()}>
          <BrowserGameRenderer game={game} startFromBoss={startFromBoss} hardMode />
        </SnowBreakoutHardModeGate>
      ) : <BrowserGameRenderer game={game} startFromBoss={startFromBoss} />}
    </main>
  );
}
