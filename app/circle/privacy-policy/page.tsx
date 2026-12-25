import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { RetroPanel } from '@/components/panels/RetroPanel';

export const metadata: Metadata = {
  title: 'プライバシーポリシー | 溶けたアイス',
  description: '合同会社 Yukimi Works が運営するサークルサイト「溶けたアイス」の個人情報の取扱いを説明します。',
  alternates: { canonical: '/circle/privacy-policy' },
};

export default function CircleLegalPage() {
  return (
    <SiteFrame hideSidebar>
      <RetroPanel title="プライバシーポリシー">
        <div className="single-panel-body detail-panel">
          <p>合同会社 Yukimi Works が運営するサークルサイト「溶けたアイス」の個人情報の取扱いを説明します。</p>
          <section className="detail-panel">
            <h2>取得する情報</h2>
            <p>Google ログインを選択した場合、Google が認証時に提供するアカウント識別子、メールアドレス、氏名・プロフィール情報を、Firebase Authentication を通じて受け取ります。サイト内のユーザーID、表示名、ゲーム成績、ランキング登録、購入履歴、コイン等の利用記録、問い合わせ内容および運営上必要なアクセス記録も取り扱います。</p>
          </section>
          <section className="detail-panel">
            <h2>Google ユーザーデータの利用</h2>
            <p>Google ユーザーデータは、本人確認、アカウントの作成・識別、ログイン状態の維持、アカウント保護と不具合対応のために使用します。Google の Gmail、Google Drive 等のコンテンツへのアクセスは求めません。Google のプロフィール名をサイトの初期表示名として使用することがあります。表示名はサイト内で変更できます。ランキングなどの公開機能では、表示名や成績等の登録内容が公開されることがあります。Google のメールアドレスや認証識別子そのものをランキングに表示することはありません。</p>
          </section>
          <section className="detail-panel">
            <h2>保存・第三者提供</h2>
            <p>認証情報は Firebase Authentication、サイト内のプロフィール・利用記録は Firebase/Cloud Firestore などの運営基盤で管理します。決済処理に必要なサイト内のユーザーID、メールアドレス、購入内容等を Stripe に提供する場合があります。Google ユーザーデータを広告目的で販売したり、Google のサービスを利用者の代理で操作したりする目的には利用しません。法令に基づく場合を除き、第三者への提供は認証、決済、ホスティング及び運営に必要な範囲に限定します。</p>
          </section>
          <section className="detail-panel">
            <h2>管理・削除</h2>
            <p>ログアウトはサイトから行うことができます。Google アカウント側で連携の許可を取り消すこともできます。許可の取り消しのみではサイトの登録情報は消えません。登録情報の閲覧・訂正・削除、退会、保有する Google ユーザーデータの削除は下記窓口にご相談ください。本人確認のうえ、法令上保存すべき記録や決済・不正防止に必要な記録等を除き対応します。</p>
          </section>
          <p>お問い合わせ：<Link href="/contact/inquiry">お問い合わせフォーム</Link></p>
          <p><Link href="/circle">サークルサイトに戻る</Link></p>
        </div>
      </RetroPanel>
    </SiteFrame>
  );
}
