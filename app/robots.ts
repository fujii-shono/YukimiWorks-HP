import type { MetadataRoute } from 'next';
import { siteConfig } from '@/data/siteConfig';
import { absoluteSiteUrl, privateCrawlerPaths } from '@/lib/siteDiscovery';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [...privateCrawlerPaths],
      },
      {
        userAgent: 'OAI-SearchBot',
        allow: '/',
        disallow: [...privateCrawlerPaths],
      },
      {
        userAgent: ['GPTBot', 'ClaudeBot', 'Google-Extended', 'CCBot'],
        disallow: '/',
      },
    ],
    sitemap: absoluteSiteUrl('/sitemap.xml'),
    host: siteConfig.siteUrl,
  };
}
