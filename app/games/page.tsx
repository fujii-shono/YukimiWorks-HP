import type { Metadata } from 'next';
import Image from 'next/image';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { RetroPanel } from '@/components/panels/RetroPanel';
import { RestrictedLink as Link } from '@/components/ui/RestrictedLink';
import { getVisibleBrowserGames } from '@/data/browserGames';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'ブラウザゲーム | 溶けたアイス',
  description: 'サークル「溶けたアイス」のブラウザゲーム一覧です。',
  alternates: { canonical: '/games' },
};

export default function BrowserGamesPage() {
  const games = getVisibleBrowserGames();

  return (
    <SiteFrame>
      <RetroPanel title="ブラウザゲーム" titleAside="Browser Games" contentClassName="listing-panel-body">
        {games.length ? (
          <div className="card-grid">
            {games.map((game) => (
              <Link href={`/games/${game.id}`} className="retro-card" key={game.id}>
                <Image
                  src={game.thumbnail}
                  alt={`${game.title}のサムネイル`}
                  width={640}
                  height={640}
                  className="retro-card-image pixel-image"
                  unoptimized
                />
                <div className="retro-card-body">
                  <h3>{game.title}</h3>
                  <p>{game.description}</p>
                  <div className="tag-list">
                    {game.tags.map((tag) => (
                      <span className="tag-badge" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="empty-state">ブラウザゲームはまだありません</p>
        )}
      </RetroPanel>
    </SiteFrame>
  );
}
