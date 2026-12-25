import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getCorporateSiteMapSections, getCircleSiteMapSections, getVisibleSiteMapSections } from '../../data/siteMap.ts';
const hrefs = (sections) => sections.flatMap((section) => section.links.map((link) => link.href));
test('企業とサークルのHTMLサイトマップを分離する', () => {
  const company = hrefs(getCorporateSiteMapSections());
  const circle = hrefs(getCircleSiteMapSections(new Date('2026-12-25T00:00:00+09:00'), false));
  assert.ok(company.includes('/sitemap') && company.includes('/content-policy'));
  assert.ok(!company.includes('/circle') && !company.includes('/games/snow-breakout'));
  for (const url of ['/circle','/games/snow-breakout','/circle/sitemap','/circle/content-policy','/circle/privacy-policy','/circle/terms']) assert.ok(circle.includes(url));
  assert.ok(!circle.includes('/sitemap') && !circle.includes('/content-policy') && !circle.includes('/products'));
  assert.ok(!hrefs(getCircleSiteMapSections(new Date('2026-12-24T17:59:59+09:00'), false)).includes('/games/snow-breakout'));
  assert.ok(hrefs(getVisibleSiteMapSections()).includes('/circle/sitemap'));
});
test('サークル利用規約・フッターはサークル専用ページへ案内する', async () => {
  const footer = await readFile(new URL('../../components/layout/Footer.tsx', import.meta.url), 'utf8');
  const terms = await readFile(new URL('../../app/circle/terms/page.tsx', import.meta.url), 'utf8');
  const policy = await readFile(new URL('../../app/circle/content-policy/page.tsx', import.meta.url), 'utf8');
  assert.match(footer, /showCircleLegalLinks \? '\/circle\/sitemap'/);
  assert.match(footer, /showCircleLegalLinks \? '\/circle\/content-policy'/);
  assert.match(terms, /href="\/circle\/content-policy"/);
  assert.doesNotMatch(policy, /robots\.txt|公開HTML|サーバーから配信/);
});

test('コンテンツ利用方針には権利者の方針と許諾のみを案内する', async () => {
  for (const relative of ['../../app/content-policy/page.tsx', '../../app/circle/content-policy/page.tsx']) {
    const source = await readFile(new URL(relative, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /対策の限界|完全に防止できるものではありません/);
    for (const heading of ['検索と引用', '転載と一括取得', 'AIモデルの学習', '利用許諾のご相談']) assert.ok(source.includes(heading));
  }
});
