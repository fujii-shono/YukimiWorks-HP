import type { MetadataRoute } from 'next';
import { corporateProducts } from '@/data/corporateProducts';
import { getVisibleSiteMapSections } from '@/data/siteMap';
import { getAllGoods, getAllNewsItems, getAllTechNotes, getAllWorks } from '@/lib/firebase/content.server';
import { absoluteSiteUrl } from '@/lib/siteDiscovery';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [techNotes, newsItems, works, goods] = await Promise.all([
    getAllTechNotes(),
    getAllNewsItems(),
    getAllWorks(),
    getAllGoods(),
  ]);

  const staticEntries: MetadataRoute.Sitemap = getVisibleSiteMapSections()
    .flatMap((section) => section.links)
    .map((item) => ({
      url: absoluteSiteUrl(item.href),
      changeFrequency: item.href === '/' ? 'weekly' : 'monthly',
      priority: item.href === '/' ? 1 : 0.7,
    }));

  const productEntries: MetadataRoute.Sitemap = corporateProducts.map((product) => ({
    url: absoluteSiteUrl(`/products/${product.id}`),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const contentEntries: MetadataRoute.Sitemap = [
    ...techNotes.filter((item) => !item.noIndex).map((item) => ({
      url: absoluteSiteUrl(`/tech-notes/${item.id}`),
      lastModified: new Date(item.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...newsItems.filter((item) => !item.noIndex).map((item) => ({
      url: absoluteSiteUrl(item.href ?? `/news/${item.id}`),
      lastModified: new Date(item.publishedAt ?? item.date),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...works.filter((item) => !item.noIndex).map((item) => {
      const publishedAt = item.publishedAt ?? item.date;
      return {
        url: absoluteSiteUrl(`/works/${item.id}`),
        ...(publishedAt ? { lastModified: new Date(publishedAt) } : {}),
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      };
    }),
    ...goods.filter((item) => !item.noIndex).map((item) => ({
      url: absoluteSiteUrl(`/goods/${item.id}`),
      lastModified: new Date(item.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];

  return [...staticEntries, ...productEntries, ...contentEntries];
}
