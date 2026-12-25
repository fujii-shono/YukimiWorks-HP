import Link from 'next/link';

export function Footer({ showCircleLegalLinks = false }: { showCircleLegalLinks?: boolean }) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <p>
        <span aria-hidden="true">❄</span> YukimiWorks <span aria-hidden="true">❄</span>
      </p>
      <small>Copyright (C) {currentYear} YukimiWorks All Rights Reserved.</small>
      <small>当サイト内の文章・画像の無断転載を禁じます。</small>
      <nav aria-label="サイト情報">
        <Link href={showCircleLegalLinks ? '/circle/sitemap' : '/sitemap'}>サイトマップ</Link>
        <Link href={showCircleLegalLinks ? '/circle/content-policy' : '/content-policy'}>コンテンツ利用方針</Link>
        {showCircleLegalLinks ? (
          <>
            <Link href="/circle/privacy-policy">プライバシーポリシー</Link>
            <Link href="/circle/terms">利用規約</Link>
          </>
        ) : null}
      </nav>
    </footer>
  );
}
