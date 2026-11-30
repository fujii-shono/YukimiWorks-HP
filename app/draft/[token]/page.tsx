import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { CorporateLayout } from '@/components/corporate/CorporateLayout';
import { SiteFrame } from '@/components/layout/SiteFrame';
import { RichBody } from '@/components/ui/RichBody';
import { getNewsThumbnail } from '@/data/news';
import { formatJapaneseDate, formatJapaneseDateObject } from '@/lib/format';
import { getDraftContentByToken } from '@/lib/firebase/content.server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '下書きプレビュー | YukimiWorks',
  robots: { index: false, follow: false, nocache: true },
  referrer: 'no-referrer',
};

function DraftNotice() {
  return <p className="draft-preview-notice" role="status">下書きリンク公開中です。このページはサイト内の一覧や検索結果には表示されません。</p>;
}

export default async function DraftPreviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const draft = await getDraftContentByToken(token);
  if (!draft) notFound();

  if (draft.kind === 'techNotes') {
    const note = draft.item;
    return (
      <CorporateLayout>
        <article className="corporate-tech-note-detail">
          <div className="corporate-container">
            <DraftNotice />
            <header>
              <time dateTime={note.publishedAt}>{formatJapaneseDateObject(new Date(note.publishedAt))}</time>
              <h1>{note.title}</h1>
            </header>
            {note.thumbnail ? <Image src={note.thumbnail} alt={`${note.title}のサムネイル`} width={960} height={540} className="corporate-tech-note-eyecatch" priority unoptimized /> : null}
            <RichBody body={note.body} className="corporate-tech-note-body" />
          </div>
        </article>
      </CorporateLayout>
    );
  }

  if (draft.kind === 'news') {
    const article = draft.item;
    return (
      <SiteFrame>
        <section className="window-panel single-panel-body detail-panel">
          <DraftNotice />
          <div className="page-intro"><h2>{article.title}</h2><p>{formatJapaneseDate(article.date)}</p><hr /></div>
          <Image src={getNewsThumbnail(article)} alt={`${article.title}のサムネイル`} width={560} height={315} className="detail-eyecatch" unoptimized />
          <RichBody body={article.body ?? article.title} />
        </section>
      </SiteFrame>
    );
  }

  if (draft.kind === 'goods') {
    const item = draft.item;
    return (
      <SiteFrame>
        <section className="window-panel single-panel-body detail-panel">
          <DraftNotice />
          <div className="page-intro"><h2>{item.title}</h2><hr /></div>
          {item.thumbnail ? <Image src={item.thumbnail} alt={`${item.title}のサムネイル`} width={800} height={450} className="detail-media" unoptimized /> : null}
          {item.body ? <RichBody body={item.body} className="detail-body-center" /> : null}
        </section>
      </SiteFrame>
    );
  }

  const work = draft.item;
  const thumbnail = work.thumbnail.trim();
  const additionalMedia = work.media?.filter((media) => media.src !== thumbnail);
  return (
    <SiteFrame>
      <section className="window-panel single-panel-body detail-panel">
        <DraftNotice />
        <div className="page-intro"><h2>{work.title}</h2><hr /></div>
        <div className="detail-media-stack">
          {thumbnail ? <Image src={thumbnail} alt={`${work.title}のサムネイル`} width={800} height={450} className="detail-media" unoptimized /> : null}
          {additionalMedia?.map((media, index) => media.type === 'image'
            ? <Image key={`${media.src}-${index}`} src={media.src} alt={media.alt ?? `${work.title}の画像`} width={800} height={600} className="detail-media" unoptimized />
            : <video key={`${media.src}-${index}`} src={media.src} controls className="detail-media" />)}
        </div>
        {work.body ? <RichBody body={work.body} className="detail-body-center" /> : null}
        <div className="tag-list tag-list-center">{work.tags.map((tag) => <span key={tag} className="tag-badge">{tag}</span>)}</div>
      </section>
    </SiteFrame>
  );
}
