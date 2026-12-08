import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BrowserGameRenderer } from '@/components/games/BrowserGameRenderer';
import { getBrowserGame } from '@/data/browserGames';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const game = getBrowserGame(id);
  if (!game) return {};

  return {
    title: `${game.title}をプレイ | 溶けたアイス`,
    description: game.description,
    alternates: { canonical: `/games/${game.id}` },
  };
}

export default async function BrowserGamePlayPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ start?: string | string[] }>;
}) {
  const { id } = await params;
  const { start } = await searchParams;
  const game = getBrowserGame(id);
  if (!game) notFound();
  const startFromBoss = game.componentId === 'snow-breakout' && start === 'boss';

  return (
    <main className="browser-game-play-page">
      <BrowserGameRenderer game={game} startFromBoss={startFromBoss} />
    </main>
  );
}
