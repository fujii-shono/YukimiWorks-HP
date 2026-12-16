import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { CorporateLayout } from '@/components/corporate/CorporateLayout';
import { SalesLinkManager } from '@/components/corporate/SalesLinkManager';
import { isFirebaseAdminSession } from '@/lib/firebase/admin';

const SALES_ADMIN_SESSION_COOKIE = 'yw_sales_admin';

export const metadata: Metadata = {
  title: '営業リンク管理 | YukimiWorks',
  robots: { index: false, follow: false, nocache: true },
};

export default async function SalesLinksPage() {
  const cookieStore = await cookies();
  const authorized = await isFirebaseAdminSession(cookieStore.get(SALES_ADMIN_SESSION_COOKIE)?.value);
  if (!authorized) notFound();

  return (
    <CorporateLayout>
      <section className="corporate-section sales-links-page">
        <div className="corporate-container">
          <SalesLinkManager />
        </div>
      </section>
    </CorporateLayout>
  );
}

