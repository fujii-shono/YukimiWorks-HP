import type { Metadata } from 'next';
import Link from 'next/link';
import { CorporateLayout } from '@/components/corporate/CorporateLayout';

export const metadata: Metadata = {
  title: 'コンテンツ利用方針 | YukimiWorks',
  description: 'YukimiWorksが公開する文章、画像、技術ノートの引用、転載、自動取得、AI学習利用に関する方針です。',
  alternates: { canonical: '/content-policy' },
};

export default function ContentPolicyPage() {
  return (
    <CorporateLayout>
      <div className="corporate-page-hero corporate-container">
        <h1>コンテンツ利用方針</h1>
        <span>YukimiWorksが公開する文章、画像、技術ノートなどの取り扱いを定めます。</span>
      </div>
      <article className="corporate-policy corporate-container">
        <section>
          <h2>検索と引用</h2>
          <p>検索エンジンやAI検索が、公開ページを発見し、出典として記事名と正式URLを案内することは妨げません。引用する場合は、必要な範囲にとどめ、YukimiWorksの記事名と正式URLを明記してください。</p>
        </section>
        <section>
          <h2>転載と一括取得</h2>
          <p>公開されている文章、画像、動画、配布データなどを、許可なく転載、再配布、データセット化することは許諾しません。大量のページを自動取得し、内容の全部または実質的な部分を保存・複製する利用も同様です。</p>
        </section>
        <section>
          <h2>AIモデルの学習</h2>
          <p>公開コンテンツを、生成AIその他の機械学習モデルの学習、追加学習、評価用データセットとして利用することは、別途の書面による許可がない限り許諾しません。<code>robots.txt</code>にも、識別可能な学習目的クローラへの意思を表示します。</p>
        </section>
        <section>
          <h2>技術的な限界</h2>
          <p><code>robots.txt</code>は対応するクローラへのルールであり、アクセス制御や認証の代わりにはなりません。強い保護が必要な本文は公開HTMLに含めず、認証と利用権限の確認後にサーバーから配信する必要があります。</p>
        </section>
        <section>
          <h2>利用許諾のご相談</h2>
          <p>転載、データ提供、AI学習を含む二次利用を希望する場合は、利用範囲と目的を添えて<Link href="/contact/inquiry">お問い合わせ</Link>ください。</p>
        </section>
      </article>
    </CorporateLayout>
  );
}
