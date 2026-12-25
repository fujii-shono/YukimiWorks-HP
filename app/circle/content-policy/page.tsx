import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { RetroPanel } from '@/components/panels/RetroPanel';

export const metadata: Metadata = {
  title: 'コンテンツ利用方針 | 溶けたアイス',
  description: 'サークル「溶けたアイス」が公開する作品、音楽、ゲームや配布物等の利用についてご案内します。',
  alternates: { canonical: '/circle/content-policy' },
};

export default function CircleContentPolicyPage() {
  return (
    <SiteFrame hideSidebar>
      <RetroPanel title="コンテンツ利用方針">
        <div className="single-panel-body detail-panel">
          <p>サークル「溶けたアイス」が公開するイラスト、文章、音楽、ゲーム、画像、動画、配布データなどのうち、当サークルが権利を有するコンテンツの取り扱いを定めます。個別に利用条件を定めている作品は、その条件に従ってください。</p>
          <section className="detail-panel">
            <h2>検索と引用</h2>
            <p>検索エンジンやAI検索が公開ページを発見し、出典として作品名や正式URLを案内することは妨げません。引用する場合は、必要な範囲にとどめ、作品名と正式URLを明記してください。</p>
          </section>
          <section className="detail-panel">
            <h2>転載と一括取得</h2>
            <p>公開されている作品、音楽、ゲーム、画像、動画、配布データなどを、許可なく転載、再配布、データセット化することは許諾しません。大量に自動取得し、内容の全部または実質的な部分を保存・複製する利用も同様です。サイト上で公開されているゲームを通常どおり遊ぶことは妨げません。</p>
          </section>
          <section className="detail-panel">
            <h2>AIモデルの学習</h2>
            <p>公開コンテンツを、生成AIその他の機械学習モデルの学習、追加学習、評価用データセットとして利用することは、別途の書面による許可がない限り許諾しません。</p>
          </section>

          <section className="detail-panel">
            <h2>利用許諾のご相談</h2>
            <p>転載、データ提供、AI学習を含む二次利用を希望する場合は、利用範囲と目的を添えて<Link href="/contact/inquiry">お問い合わせ</Link>ください。</p>
          </section>
          <p><Link href="/circle">サークルサイトに戻る</Link></p>
        </div>
      </RetroPanel>
    </SiteFrame>
  );
}
