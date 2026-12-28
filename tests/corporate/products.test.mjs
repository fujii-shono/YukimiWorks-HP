import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';
import { corporateProducts } from '../../data/corporateProducts.ts';
import { getCircleSiteMapSections } from '../../data/siteMap.ts';

const getProduct = id => corporateProducts.find(product => product.id === id);
const source = path => readFile(new URL('../../' + path, import.meta.url), 'utf8');
const asset = path => new URL('../../public' + path, import.meta.url);

test('company products retain PORTLINK and MEGA in their original ordering and add Noats third', () => {
  assert.deepEqual(corporateProducts.map(product => product.id), ['fanport', 'mega-factory', 'noats']);
  assert.equal(new Set(corporateProducts.map(product => product.id)).size, corporateProducts.length);
  assert.equal(getProduct('fanport').title, '同時SNS投稿ツール PORTLINK');
  assert.equal(getProduct('fanport').primaryCta.href, 'https://rikuari.com/portlink');
  assert.equal(getProduct('fanport').introVideo.src, '/products/portlink-intro.mp4');
  assert.equal(getProduct('mega-factory').title, 'MEGA製作所');
  assert.equal(getProduct('mega-factory').thumbnail, '/products/mega-factory-og.webp');
  assert.equal(getProduct('fanport').useThumbnailAsSocialImage, undefined);
  assert.equal(getProduct('mega-factory').useThumbnailAsSocialImage, undefined);
});

test('Noats advertises only the approved early-experience service and public CTA', () => {
  const product = getProduct('noats');
  assert.equal(product.title, 'Noats（ノーツ）');
  assert.equal(product.summary, 'ひとことから、つながる。フォロワー数やバズにとらわれず、同じ趣味や気持ちの人と出会えるサービス。');
  assert.equal(product.challenge, 'SNSでは、周囲の反応やフォロワー数が気になり、好きなことを自由に発信しづらいことがあります。Noatsは、投稿した言葉をきっかけに、内容や気持ちの近い人と出会える仕組みを研究・開発したサービスです。');
  assert.deepEqual(product.capabilities, [
    '投稿した言葉から内容や気持ちの近いポストを探索',
    'フォロー機能や一般的なタイムラインに依存しない仕組み',
    '匿名での投稿も可能',
    '自分の興味に合ったポストをおすすめ',
  ]);
  assert.equal(product.availabilityNote, '現在、無料の先行体験版を公開中。');
  assert.deepEqual(product.primaryCta, { label: 'Noatsを使う', href: 'https://noats.jp' });
  assert.doesNotMatch(JSON.stringify(product), /vercel\.app|preview-stable/);
});

test('Noats uses the official 1200 x 630 PNG and the native portrait MP4 player assets', async () => {
  const product = getProduct('noats');
  assert.equal(product.thumbnail, '/products/noats-ogp.png');
  assert.equal(product.useThumbnailAsSocialImage, true);
  assert.match(product.thumbnailAlt, /ひとことから、つながる。/);
  const image = await sharp(await readFile(asset(product.thumbnail))).metadata();
  assert.deepEqual([image.format, image.width, image.height], ['png', 1200, 630]);
  assert.deepEqual([product.thumbnailWidth, product.thumbnailHeight], [image.width, image.height]);
  const poster = await sharp(await readFile(asset(product.introVideo.poster))).metadata();
  assert.equal(poster.format, 'webp');
  assert.equal(poster.width, 480);
  assert.equal(poster.height, 854);
  const mp4 = await readFile(asset(product.introVideo.src));
  assert.equal(mp4.subarray(4, 8).toString(), 'ftyp');
  assert.ok(mp4.includes(Buffer.from('mdat')) && mp4.includes(Buffer.from('moov')));
  assert.match(product.introVideo.label, /探索体験/);
});

test('both listing surfaces and discovery indexes use the shared products data without manual duplication', async () => {
  const files = [
    'components/corporate/CorporateProductList.tsx', 'app/products/[id]/page.tsx',
    'app/sitemap/page.tsx', 'app/sitemap.ts', 'app/llms.txt/route.ts',
  ];
  for (const file of files) {
    const text = await source(file);
    assert.match(text, /corporateProducts\.map/, file);
    assert.doesNotMatch(text, /\/products\/noats['"]/, file);
  }
  for (const file of ['app/page.tsx', 'app/products/page.tsx']) {
    assert.match(await source(file), /<CorporateProductList\b/, file);
  }
  const detail = await source('app/products/[id]/page.tsx');
  assert.match(detail, /product\.useThumbnailAsSocialImage && product\.thumbnail/);
  assert.match(detail, /<ProductIntroVideo \{\.\.\.product\.introVideo\} \/>/);
  const circlePaths = getCircleSiteMapSections().flatMap(section => section.links.map(link => link.href));
  assert.ok(circlePaths.every(path => !path.startsWith('/products')));
});
