import { NextResponse } from 'next/server';
import { getTechNoteDescription } from '@/data/techNotes';
import { getAllTechNotes } from '@/lib/firebase/content.server';
import { absoluteSiteUrl } from '@/lib/siteDiscovery';

export const dynamic = 'force-dynamic';

export async function GET() {
  const notes = (await getAllTechNotes())
    .filter((note) => !note.noIndex)
    .map((note) => ({
      id: note.id,
      title: note.title,
      description: note.seoDescription ?? getTechNoteDescription(note),
      publishedAt: note.publishedAt,
      url: absoluteSiteUrl(`/tech-notes/${note.id}`),
    }));

  return NextResponse.json(
    {
      name: 'YukimiWorks 技術ノート',
      description: 'YukimiWorksの技術ノートを発見するための、本文を含まない公開索引です。',
      license: absoluteSiteUrl('/content-policy'),
      notes,
    },
    {
      headers: {
        'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      },
    },
  );
}
