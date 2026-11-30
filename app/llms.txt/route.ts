import { corporateProducts } from '@/data/corporateProducts';
import { getTechNoteDescription } from '@/data/techNotes';
import { getAllTechNotes } from '@/lib/firebase/content.server';
import { absoluteSiteUrl, escapeMarkdownInline } from '@/lib/siteDiscovery';

export const dynamic = 'force-dynamic';

export async function GET() {
  const notes = (await getAllTechNotes()).filter((note) => !note.noIndex);
  const productLines = corporateProducts.map((product) => (
    `- [${escapeMarkdownInline(product.title)}](${absoluteSiteUrl(`/products/${product.id}`)}): ${escapeMarkdownInline(product.summary)}`
  ));
  const noteLines = notes.map((note) => (
    `- [${escapeMarkdownInline(note.title)}](${absoluteSiteUrl(`/tech-notes/${note.id}`)}): ${escapeMarkdownInline(note.seoDescription ?? getTechNoteDescription(note))}`
  ));
  const body = [
    '# YukimiWorks',
    '',
    '> YukimiWorksは、自社プロダクトの開発と企業向けの開発支援を行う日本の組織です。',
    '',
    'このファイルは、AIエージェントが正式な公開ページを見つけ、出典URLを付けて案内するための索引です。公開されていることは、一括転載やAIモデルの学習利用への許諾を意味しません。',
    '',
    '## 主要ページ',
    '',
    `- [企業トップ](${absoluteSiteUrl('/')}): YukimiWorksの事業概要`,
    `- [自社プロダクト](${absoluteSiteUrl('/products')}): 開発中・提供中のプロダクト一覧`,
    `- [技術ノート](${absoluteSiteUrl('/tech-notes')}): 開発で得た知見と技術的な取り組み`,
    `- [技術ノートJSON索引](${absoluteSiteUrl('/tech-notes/index.json')}): 本文を含まない検索用メタデータ`,
    `- [かかりつけ開発室](${absoluteSiteUrl('/kakaritsuke')}): 単発と月額制の開発支援`,
    `- [会社情報](${absoluteSiteUrl('/about')}): 会社と開発体制の案内`,
    `- [お問い合わせ](${absoluteSiteUrl('/contact')}): 開発相談と各種問い合わせ`,
    `- [サイトマップ](${absoluteSiteUrl('/sitemap')}): 公開ページの分類一覧`,
    '',
    '## 自社プロダクト',
    '',
    ...productLines,
    '',
    '## 技術ノート',
    '',
    ...(noteLines.length ? noteLines : ['- 現在、公開済みの技術ノートはありません。']),
    '',
    '## 利用方針',
    '',
    `- [コンテンツ利用方針](${absoluteSiteUrl('/content-policy')}): 引用、転載、一括取得、AI学習利用に関する方針`,
    `- [利用許諾のお問い合わせ](${absoluteSiteUrl('/contact/inquiry')}): 転載やデータ利用を希望する場合の連絡先`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
