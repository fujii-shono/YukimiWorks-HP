import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BrowserGameRenderer } from '@/components/games/BrowserGameRenderer';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { RestrictedLink as Link } from '@/components/ui/RestrictedLink';
import { browserGames, getBrowserGame } from '@/data/browserGames';

export function generateStaticParams() {
  return browserGames.map((game) => ({ id: game.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const game = getBrowserGame(id);
  if (!game) return {};

  return {
    title: `${game.title} | 溶けたアイス`,
    description: game.description,
    alternates: { canonical: `/games/${game.id}` },
  };
}

export default async function BrowserGamePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const game = getBrowserGame(id);
  if (!game) notFound();

  return (
    <SiteFrame>
      <section className="window-panel detail-panel browser-game-detail">
        <Link href="/games" className="back-link">
          &larr; ブラウザゲーム一覧へ戻る
        </Link>
        <div className="page-intro">
          <h2>{game.title}</h2>
          <hr />
        </div>
        <div className="browser-game-stage">
          <BrowserGameRenderer game={game} />
        </div>
      </section>
    </SiteFrame>
  );
}
