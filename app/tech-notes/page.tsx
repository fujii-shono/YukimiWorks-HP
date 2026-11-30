import type { Metadata } from 'next';
import { CorporateLayout } from '@/components/corporate/CorporateLayout';
import { CorporateTechNoteList } from '@/components/corporate/CorporateTechNoteList';
import { getAllTechNotes } from '@/lib/firebase/content.server';

export const metadata: Metadata = {
  title: '技術ノート | YukimiWorks',
  description: 'YukimiWorksの開発で得た知見や技術的な取り組みを紹介します。',
  alternates: {
    canonical: '/tech-notes',
    types: { 'application/json': '/tech-notes/index.json' },
  },
};

export const dynamic = 'force-dynamic';

export default async function TechNotesPage() {
  const notes = await getAllTechNotes();

  return (
    <CorporateLayout>
      <div className="corporate-page-hero corporate-container">
        <h1>技術ノート</h1>
        <span>YukimiWorksの開発で得た知見や技術的な取り組みを紹介します。</span>
      </div>
      <section className="corporate-section corporate-section-soft" aria-label="技術ノート一覧">
        <div className="corporate-container">
          {notes.length ? <CorporateTechNoteList notes={notes} /> : <p className="corporate-empty-state">まだ技術ノートはありません。</p>}
        </div>
      </section>
    </CorporateLayout>
  );
}
