import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CorporateLayout } from '@/components/corporate/CorporateLayout';
import { corporateProducts } from '@/data/corporateProducts';
import { ProductIntroVideo } from '@/components/corporate/ProductIntroVideo';

export function generateStaticParams() {
  return corporateProducts.map((product) => ({ id: product.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = corporateProducts.find((item) => item.id === id);
  if (!product) return {};
  const title = `${product.title} | YukimiWorks`;
  const description = product.summary;
  return {
    title,
    description,
    ...(product.useThumbnailAsSocialImage && product.thumbnail ? {
      alternates: { canonical: `/products/${product.id}`, types: { 'text/markdown': '/llms.txt' } },
      openGraph: {
        title,
        description,
        url: `/products/${product.id}`,
        images: [{
          url: product.thumbnail,
          width: product.thumbnailWidth ?? 1306,
          height: product.thumbnailHeight ?? 740,
          alt: product.thumbnailAlt ?? `${product.title}の画面`,
        }],
      },
      twitter: { card: 'summary_large_image', title, description, images: [product.thumbnail] },
    } : {}),
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = corporateProducts.find((item) => item.id === id);
  if (!product) notFound();

  return (
    <CorporateLayout>
      <article className="corporate-product-detail">
        <div className="corporate-container">
          <Link href="/products" className="corporate-back-link">自社プロダクト一覧へ戻る</Link>
          {product.thumbnail ? (
            <Image
              src={product.thumbnail}
              alt={product.thumbnailAlt ?? `${product.title}の画面`}
              width={product.thumbnailWidth ?? 1306}
              height={product.thumbnailHeight ?? 740}
              className="corporate-product-hero-image"
              priority
            />
          ) : null}
          <header>
            <h1>{product.title}</h1>
            <p className="corporate-product-catchphrase">{product.summary}</p>
            {product.availabilityNote ? <p className="corporate-product-availability">{product.availabilityNote}</p> : null}
            {product.primaryCta ? (
              <div className="corporate-product-primary-cta">
                <Link href={product.primaryCta.href} className="corporate-button">{product.primaryCta.label}</Link>
              </div>
            ) : null}
          </header>
          <div className="corporate-product-body">
            <section className={product.introVideo ? 'corporate-product-intro-with-video' : undefined}>
              <div>
                <h2>{product.challengeHeading ?? 'こんな課題に'}</h2>
                <p>{product.challenge}</p>
              </div>
              {product.introVideo ? <ProductIntroVideo {...product.introVideo} /> : null}
            </section>
            <section>
              <h2>{product.capabilitiesHeading ?? 'できること'}</h2>
              <ul>
                {product.capabilities.map((capability) => <li key={capability}>{capability}</li>)}
              </ul>
            </section>
            {product.supportedSocialNetworks ? (
              <section>
                <h2>対応SNS</h2>
                <ul>
                  {product.supportedSocialNetworks.map((socialNetwork) => <li key={socialNetwork}>{socialNetwork}</li>)}
                </ul>
                {product.socialNetworkNote ? <p>{product.socialNetworkNote}</p> : null}
              </section>
            ) : null}
            <span className="corporate-product-category">{product.category}</span>
          </div>
        </div>
      </article>
    </CorporateLayout>
  );
}
