import { siteConfig } from '@/data/siteConfig';

export const privateCrawlerPaths = ['/api/', '/circle/admin', '/draft/', '/go/', '/proposal/', '/sales-links', '/works/r18/'] as const;

export function absoluteSiteUrl(path: string) {
  return new URL(path, `${siteConfig.siteUrl.replace(/\/$/, '')}/`).toString();
}

export function escapeMarkdownInline(value: string) {
  return value.replaceAll('\\', '\\\\').replaceAll('[', '\\[').replaceAll(']', '\\]').replaceAll('\n', ' ').trim();
}
