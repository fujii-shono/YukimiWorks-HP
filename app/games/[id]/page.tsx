import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { GameRankingButton } from '@/components/games/GameRankingButton';
import { SnowBreakoutPurchase } from '@/components/games/SnowBreakoutPurchase';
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
          <p>{game.description}</p>
        </div>
        <Image
          src={game.ogImage}
          alt={`${game.title}のサムネイル`}
          width={1200}
          height={630}
          className="browser-game-detail-thumbnail pixel-image"
          priority
          unoptimized
        />
        <div className="browser-game-start-area">
          <Link href={`/games/${game.id}/play`} className="pixel-button browser-game-start-button">
            START
          </Link>
          <GameRankingButton componentId={game.componentId} />
          {game.componentId === 'snow-breakout' ? <SnowBreakoutPurchase /> : null}
          {game.componentId === 'snow-breakout' ? (
            <>
              <Link href={`/games/${game.id}/play?start=boss`} className="pixel-button browser-game-boss-start-button">
                ボスから挑戦
              </Link>
              <Link href={`/games/${game.id}/play?mode=hard`} className="pixel-button browser-game-boss-start-button">
                ハードモード
              </Link>
              <Link href={`/games/${game.id}/play?mode=hard&start=boss`} className="pixel-button browser-game-boss-start-button">
                ハードでボスから挑戦
              </Link>
            </>
          ) : null}
        </div>
      </section>
    </SiteFrame>
  );
}
