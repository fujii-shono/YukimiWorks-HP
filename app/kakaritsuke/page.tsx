import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { CorporateLayout } from '@/components/corporate/CorporateLayout';

export const metadata: Metadata = {
  title: 'かかりつけ開発室 | YukimiWorks',
  description: '単発3万円（税別）からの開発・改修と、月額の開発支援。Excel集計の自動化や既存システムの改修をご相談いただけます。',
};

const examples = [
  {
    title: 'Excel集計・報告書自動作成',
    icon: '/icons/kakaritsuke/01-excel-report.svg',
  },
  {
    title: '二段階認証実装などセキュリティ強化対応',
    icon: '/icons/kakaritsuke/02-two-factor.svg',
  },
  {
    title: 'AI電話対応システム',
    icon: '/icons/kakaritsuke/03-ai-phone.svg',
  },
  {
    title: 'アプリサービスのMCP対応',
    icon: '/icons/kakaritsuke/04-mcp.svg',
  },
  {
    title: 'ローカルLLMによる業務システム',
    icon: '/icons/kakaritsuke/05-local-llm.svg',
  },
] as const;

const plans = [
  {
    name: 'ライト',
    price: '10万',
    featured: false,
    features: ['既存機能の改修・社内ツール作成', '月1回のオンライン定例', '月次の対応報告'],
  },
  {
    name: 'スタンダード',
    price: '20万',
    featured: true,
    features: ['新機能の追加・AI機能の導入', '月2回のオンライン定例', '月単位の開発計画'],
  },
  {
    name: 'パートナー',
    price: '40万',
    featured: false,
    features: ['新規サービス・大規模システム', '月2回のオンライン定例', '月1回の会社訪問', '中長期の開発ロードマップ'],
  },
] as const;

export default function KakaritsukePage() {
  return (
    <CorporateLayout>
      <section className="kakaritsuke-banner" aria-labelledby="kakaritsuke-title">
        <div className="kakaritsuke-banner-copy">
          <h1 id="kakaritsuke-title">
            <span className="kakaritsuke-title-mark-frame" aria-hidden="true">
              <Image
                src="/brand/kakaritsuke-open-door.png"
                alt=""
                width={1254}
                height={1254}
                className="kakaritsuke-title-mark"
              />
            </span>
            <span>かかりつけ開発室</span>
          </h1>
          <p>会社に、いつでも相談できる開発室を。</p>
          <p>小さな改修は1件から。新機能の開発や保守は月額で支援します。</p>
        </div>
        <div className="kakaritsuke-banner-media">
          <Image
            src="/brand/kakaritsuke-banner.png"
            alt="オフィスでクリップボードを手に相談内容を確認する開発担当者"
            width={1774}
            height={887}
            className="kakaritsuke-banner-image"
            priority
            sizes="(max-width: 720px) 100vw, 50vw"
          />
        </div>
      </section>

      <section className="corporate-section corporate-section-soft">
        <div className="corporate-container kakaritsuke-content kakaritsuke-intro">
          <div className="corporate-section-heading"><h2>かかりつけ開発室とは？</h2></div>
          <p>単発の開発・改修から、月額での継続支援まで。<br />業務ツールの開発、既存システムの改修、新規サービスの立ち上げを支援します。</p>
        </div>
      </section>

      <section className="corporate-section">
        <div className="corporate-container kakaritsuke-content">
          <div className="corporate-section-heading"><h2>開発事例</h2></div>
          <div className="kakaritsuke-example-list">
            {[examples.slice(0, 3), examples.slice(3)].map((row, index) => (
              <div className="kakaritsuke-example-row" key={index}>
                {row.map((example) => (
                  <article key={example.title}>
                    <Image
                      src={example.icon}
                      alt=""
                      width={48}
                      height={48}
                      className="kakaritsuke-example-icon"
                    />
                    <h3>{example.title}</h3>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="plans" className="corporate-section corporate-section-soft">
        <div className="corporate-container kakaritsuke-content">
          <div className="corporate-section-heading"><h2>料金プラン</h2></div>
          <section aria-labelledby="spot-plan-title">
            <div className="corporate-plan-grid" style={{ gridTemplateColumns: 'minmax(0, 1fr)', marginBottom: 40 }}>
              <article>
                <h3 id="spot-plan-title">単発の開発・改修</h3>
                <p className="corporate-plan-price"><strong>3万円〜</strong><span>／件（税別）</span></p>
                <p>月額契約なしで、作業を1件からご依頼いただけます。</p>
                <ul>
                  <li>Excel・CSVの転記や集計など、定型作業を1つ自動化</li>
                  <li>既存Webサイトの一部を改修（例：スマートフォンでの表示崩れ）</li>
                  <li>作業範囲・料金・納期を着手前にご案内</li>
                </ul>
                <Link href="/contact/development" className="corporate-button" style={{ width: 'fit-content', maxWidth: '100%' }}>単発の開発・改修を相談する</Link>
              </article>
            </div>
          </section>
          <div className="corporate-section-heading"><h2>月額の開発支援</h2></div>
          <div className="corporate-plan-grid">
            {plans.map((plan) => (
              <article key={plan.name} className={plan.featured ? 'featured' : undefined}>
                {plan.featured ? <p className="corporate-plan-label">おすすめ</p> : null}
                <h3>{plan.name}</h3>
                <p className="corporate-plan-price"><strong>{plan.price}</strong><span>円／月（税別）</span></p>
                <ul>{plan.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="corporate-section" aria-labelledby="kakaritsuke-approach-title">
        <div className="corporate-container kakaritsuke-content kakaritsuke-intro">
          <div className="corporate-section-heading">
            <h2 id="kakaritsuke-approach-title">効果の大きいところから、小さく作る</h2>
          </div>
          <p>かかりつけ開発室では、今ある仕組みを活かしながら、負担を減らせる部分に絞ってご提案します。必要なところだけを作るので、費用を抑えて始められます。</p>
        </div>
      </section>

      <section className="corporate-cta-section">
        <div className="corporate-container kakaritsuke-content">
          <h2>まずはご相談から</h2>
          <Link href="/contact/development" className="corporate-button">かかりつけ開発室で相談する。</Link>
        </div>
      </section>
    </CorporateLayout>
  );
}
