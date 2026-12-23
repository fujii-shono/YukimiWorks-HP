import type { Metadata } from 'next';
import Link from 'next/link';
import { CorporateLayout } from '@/components/corporate/CorporateLayout';
import { corporateProducts } from '@/data/corporateProducts';
import { getVisibleSiteMapSections, type SiteMapLink } from '@/data/siteMap';
import { getAllGoods, getAllNewsItems, getAllTechNotes, getAllWorks } from '@/lib/firebase/content.server';
import { absoluteSiteUrl } from '@/lib/siteDiscovery';

export const metadata: Metadata = {
  title: 'サイトマップ | YukimiWorks',
  description: 'YukimiWorksの企業サイト、技術ノート、サークル活動の公開ページ一覧です。',
  alternates: { canonical: '/sitemap' },
};

export const dynamic = 'force-dynamic';

function LinkList({ links }: { links: SiteMapLink[] }) {
  return (
    <ul>
      {links.map((link) => (
        <li key={link.href}>
          <Link href={link.href}>{link.label}</Link>
        </li>
      ))}
    </ul>
  );
}

export default async function SiteMapPage() {
  const [techNotes, newsItems, works, goods] = await Promise.all([
    getAllTechNotes(),
    getAllNewsItems(),
    getAllWorks(),
    getAllGoods(),
  ]);
  const dynamicSections = [
    {
      title: '自社プロダクト',
      links: corporateProducts.map((item) => ({ href: `/products/${item.id}`, label: item.title })),
    },
    {
      title: '技術ノート',
      links: techNotes.filter((item) => !item.noIndex).map((item) => ({ href: `/tech-notes/${item.id}`, label: item.title })),
    },
    {
      title: 'ニュース',
      links: newsItems.filter((item) => !item.noIndex).map((item) => ({ href: item.href ?? `/news/${item.id}`, label: item.title })),
    },
    {
      title: '作品',
      links: works.filter((item) => !item.noIndex).map((item) => ({ href: `/works/${item.id}`, label: item.title })),
    },
    {
      title: 'グッズ',
      links: goods.filter((item) => !item.noIndex).map((item) => ({ href: `/goods/${item.id}`, label: item.title })),
    },
  ].filter((section) => section.links.length > 0);
  const allSections = [...getVisibleSiteMapSections(), ...dynamicSections];
  const allLinks = allSections.flatMap((section) => section.links);
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'YukimiWorks サイトマップ',
    itemListElement: allLinks.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      url: absoluteSiteUrl(item.href),
    })),
  }).replaceAll('<', '\\u003c');

  return (
    <CorporateLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="corporate-page-hero corporate-container">
        <h1>サイトマップ</h1>
        <span>YukimiWorksの公開ページを分類して案内します。</span>
      </div>
      <section className="corporate-section" aria-label="公開ページ一覧">
        <div className="corporate-container corporate-sitemap-grid">
          {allSections.map((section) => (
            <section className="corporate-sitemap-section" key={section.title}>
              <h2>{section.title}</h2>
              <LinkList links={section.links} />
            </section>
          ))}
        </div>
      </section>
    </CorporateLayout>
  );
}
