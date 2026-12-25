import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { RetroPanel } from '@/components/panels/RetroPanel';

export const metadata: Metadata = {
  title: '利用規約 | 溶けたアイス',
  description: '合同会社 Yukimi Works が運営するサークルサイト「溶けたアイス」の利用に関する基本事項です。',
  alternates: { canonical: '/circle/terms' },
};

export default function CircleLegalPage() {
  return (
    <SiteFrame hideSidebar>
      <RetroPanel title="利用規約">
        <div className="single-panel-body detail-panel">
          <p>合同会社 Yukimi Works が運営するサークルサイト「溶けたアイス」の利用に関する基本事項です。</p>
          <section className="detail-panel">
            <h2>サービスとアカウント</h2>
            <p>本サイトはサークル活動、作品、イベント、グッズ、ブラウザゲーム等の情報を提供します。登録、ログイン、購入等を必要とする機能があります。アカウントはご自身で管理し、第三者への不正な利用を許さないでください。</p>
          </section>
          <section className="detail-panel">
            <h2>禁止事項</h2>
            <p>法令に違反する行為、他者の権利を侵害する行為、他の利用者への迷惑行為、本人になりすます行為、サイトやゲームへの不正アクセス、ランキングや決済の不正操作、運営に支障を及ぼす行為を禁止します。悪質な違反が確認されたときは、必要かつ相当な範囲で利用制限等を行うことがあります。</p>
          </section>
          <section className="detail-panel">
            <h2>購入とゲーム</h2>
            <p>有料機能、コイン等の価格や利用条件は購入時の画面に表示します。不具合や決済に関するご相談はお問い合わせ窓口にご連絡ください。</p>
          </section>
          <section className="detail-panel">
            <h2>コンテンツ・個人情報</h2>
            <p>サイト上のコンテンツの利用は<Link href="/circle/content-policy">コンテンツ利用方針</Link>に従ってください。登録情報等の取扱いは<Link href="/circle/privacy-policy">プライバシーポリシー</Link>に定めます。</p>
          </section>
          <p>お問い合わせ：<Link href="/contact/inquiry">お問い合わせフォーム</Link></p>
          <p><Link href="/circle">サークルサイトに戻る</Link></p>
        </div>
      </RetroPanel>
    </SiteFrame>
  );
}
