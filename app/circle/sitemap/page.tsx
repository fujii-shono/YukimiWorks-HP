import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { RetroPanel } from '@/components/panels/RetroPanel';
import { getCircleSiteMapSections } from '@/data/siteMap';
import { getAllGoods, getAllNewsItems, getAllWorks } from '@/lib/firebase/content.server';

export const metadata: Metadata = {
  title: 'サイトマップ | 溶けたアイス',
  description: 'サークル「溶けたアイス」の作品、ゲーム、グッズとサイト情報の一覧です。',
  alternates: { canonical: '/circle/sitemap' },
};

export const dynamic = 'force-dynamic';

export default async function CircleSiteMapPage() {
  const [news, works, goods] = await Promise.all([getAllNewsItems(), getAllWorks(), getAllGoods()]);
  const sections = [
    ...getCircleSiteMapSections(),
    { title: 'ニュース', links: news.filter((item) => !item.noIndex).map((item) => ({ href: item.href ?? `/news/${item.id}`, label: item.title })).filter((item) => /^\/(?:circle|news|works|goods|games|links|messages)(?:\/|$)/.test(item.href)) },
    { title: '作品', links: works.filter((item) => !item.noIndex).map((item) => ({ href: `/works/${item.id}`, label: item.title })) },
    { title: 'グッズ', links: goods.filter((item) => !item.noIndex).map((item) => ({ href: `/goods/${item.id}`, label: item.title })) },
  ].filter((section) => section.links.length > 0);

  return (
    <SiteFrame hideSidebar>
      <RetroPanel title="サイトマップ">
        <div className="single-panel-body detail-panel">
          <p>サークル「溶けたアイス」のサイト内ページをご案内します。</p>
          {sections.map((section) => (
            <section className="detail-panel" key={section.title}>
              <h2>{section.title}</h2>
              <ul>
                {section.links.map((item) => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}
              </ul>
            </section>
          ))}
          <p><Link href="/circle">サークルサイトに戻る</Link></p>
        </div>
      </RetroPanel>
    </SiteFrame>
  );
}
