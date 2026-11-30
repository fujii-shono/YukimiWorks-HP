export type TechNoteBodySegment =
  | { type: 'text'; value: string }
  | { type: 'strikethrough'; value: string }
  | { type: 'link'; label: string; href: string }
  | { type: 'media'; src: string; mediaType: 'image' | 'video'; alt?: string };

export type TechNote = {
  id: string;
  title: string;
  body: TechNoteBodySegment[] | string;
  thumbnail?: string;
  publishedAt: string;
  seoTitle?: string;
  seoDescription?: string;
  noIndex?: boolean;
};

export function getTechNotePlainText(note: Pick<TechNote, 'title' | 'body'>) {
  if (typeof note.body === 'string') return note.body.trim() || note.title;
  const text = note.body
    .flatMap((segment) => segment.type === 'text' || segment.type === 'strikethrough' ? [segment.value] : [])
    .join('\n\n')
    .trim();
  return text || note.title;
}

export function getTechNoteDescription(note: Pick<TechNote, 'title' | 'body'>) {
  return getTechNotePlainText(note).replace(/\s+/g, ' ').slice(0, 160);
}
