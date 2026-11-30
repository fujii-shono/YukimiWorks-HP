import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CorporateLayout } from '@/components/corporate/CorporateLayout';
import { RichBody } from '@/components/ui/RichBody';
import { getTechNoteDescription } from '@/data/techNotes';
import { siteConfig } from '@/data/siteConfig';
import { formatJapaneseDateObject } from '@/lib/format';
import { getAllTechNotes } from '@/lib/firebase/content.server';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const note = (await getAllTechNotes()).find((item) => item.id === id);
  if (!note) return {};
  const title = note.seoTitle ?? `${note.title} | YukimiWorks`;
  const description = note.seoDescription ?? getTechNoteDescription(note);
  const canonical = `${siteConfig.siteUrl}/tech-notes/${note.id}`;
  return {
    title,
    description,
    alternates: { canonical },
    ...(note.noIndex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'article',
      publishedTime: note.publishedAt,
      ...(note.thumbnail ? { images: [{ url: note.thumbnail }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(note.thumbnail ? { images: [note.thumbnail] } : {}),
    },
  };
}

export default async function TechNoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = (await getAllTechNotes()).find((item) => item.id === id);
  if (!note) notFound();
  const description = note.seoDescription ?? getTechNoteDescription(note);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: note.title,
    description,
    url: `${siteConfig.siteUrl}/tech-notes/${note.id}`,
    mainEntityOfPage: `${siteConfig.siteUrl}/tech-notes/${note.id}`,
    datePublished: note.publishedAt,
    inLanguage: 'ja-JP',
    isAccessibleForFree: true,
    ...(note.thumbnail ? { image: note.thumbnail } : {}),
    author: { '@type': 'Organization', name: 'YukimiWorks', url: siteConfig.siteUrl },
    publisher: {
      '@type': 'Organization',
      name: 'YukimiWorks',
      url: siteConfig.siteUrl,
      logo: { '@type': 'ImageObject', url: `${siteConfig.siteUrl}/brand/yukimi-works.svg` },
    },
    copyrightHolder: { '@type': 'Organization', name: 'YukimiWorks' },
    copyrightYear: new Date(note.publishedAt).getFullYear(),
  };
  const serializedJsonLd = JSON.stringify(jsonLd).replaceAll('<', '\\u003c');

  return (
    <CorporateLayout>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializedJsonLd }} />
      <article className="corporate-tech-note-detail">
        <div className="corporate-container">
          <Link href="/tech-notes" className="corporate-back-link">技術ノート一覧へ戻る</Link>
          <header>
            <time dateTime={note.publishedAt}>{formatJapaneseDateObject(new Date(note.publishedAt))}</time>
            <h1>{note.title}</h1>
          </header>
          {note.thumbnail ? (
            <Image src={note.thumbnail} alt={`${note.title}のサムネイル`} width={960} height={540} className="corporate-tech-note-eyecatch" priority />
          ) : null}
          <RichBody body={note.body} className="corporate-tech-note-body" />
        </div>
      </article>
    </CorporateLayout>
  );
}
