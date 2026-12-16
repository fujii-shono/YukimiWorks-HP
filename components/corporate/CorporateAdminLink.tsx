'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useFirebaseAuth } from '@/components/auth/FirebaseAuthProvider';

export function CorporateAdminLink({ mobile = false }: { mobile?: boolean }) {
  const router = useRouter();
  const { firebaseUser, profile, profileResolved } = useFirebaseAuth();
  const [opening, setOpening] = useState(false);
  if (!profileResolved || profile?.role !== 'admin') return null;

  const openSalesLinks = async () => {
    if (!firebaseUser || opening) return;
    setOpening(true);
    try {
      const response = await fetch('/api/sales-proposals/session', {
        method: 'POST',
        headers: { Authorization: `Bearer ${await firebaseUser.getIdToken()}` },
      });
      if (!response.ok) throw new Error('ADMIN_SESSION_FAILED');
      router.push('/sales-links');
    } catch {
      router.push('/sales-links');
    } finally {
      setOpening(false);
    }
  };

  return (
    <details className={mobile ? 'corporate-admin-menu corporate-admin-menu-mobile' : 'corporate-admin-menu'}>
      <summary className="corporate-admin-link" aria-label="管理メニューを開く" title="管理メニュー">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19.1 13a7.8 7.8 0 0 0 0-2l2-1.6-2-3.4-2.5 1a8 8 0 0 0-1.7-1L14.5 3h-4L10 6a8 8 0 0 0-1.7 1L5.8 6l-2 3.4L5.9 11a7.8 7.8 0 0 0 0 2l-2.1 1.6 2 3.4 2.5-1a8 8 0 0 0 1.7 1l.5 3h4l.5-3a8 8 0 0 0 1.7-1l2.5 1 2-3.4L19.1 13ZM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" />
        </svg>
      </summary>
      <nav className="corporate-admin-menu-panel" aria-label="管理メニュー">
        <button type="button" disabled={opening} onClick={() => void openSalesLinks()}>{opening ? '開いています…' : '営業リンク管理'}</button>
      </nav>
    </details>
  );
}

