import Image from 'next/image';
import Link from 'next/link';
import { getTechNoteDescription, type TechNote } from '@/data/techNotes';
import { formatJapaneseDateObject } from '@/lib/format';

export function CorporateTechNoteList({ notes, headingLevel = 'h2', layout = 'grid' }: { notes: TechNote[]; headingLevel?: 'h2' | 'h3'; layout?: 'grid' | 'carousel' }) {
  const Heading = headingLevel;
  return (
    <div
      className={`corporate-tech-note-grid${layout === 'carousel' ? ' corporate-tech-note-grid-carousel' : ''}`}
      role="list"
      aria-label="技術ノート一覧"
      tabIndex={layout === 'carousel' ? 0 : undefined}
    >
      {notes.map((note) => (
        <Link key={note.id} href={`/tech-notes/${note.id}`} className="corporate-tech-note-card" role="listitem">
          <div className="corporate-tech-note-thumbnail-frame" aria-hidden={!note.thumbnail}>
            {note.thumbnail ? (
              <Image
                src={note.thumbnail}
                alt={`${note.title}のサムネイル`}
                width={560}
                height={315}
                className="corporate-tech-note-thumbnail"
              />
            ) : null}
          </div>
          <div className="corporate-tech-note-card-body">
            <time dateTime={note.publishedAt}>{formatJapaneseDateObject(new Date(note.publishedAt))}</time>
            <Heading>{note.title}</Heading>
            <p>{getTechNoteDescription(note)}</p>
            <strong>記事を読む</strong>
          </div>
        </Link>
      ))}
    </div>
  );
}
