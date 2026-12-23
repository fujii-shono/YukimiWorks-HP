import { getVisibleBrowserGames } from './browserGames.ts';

export type SiteMapLink = {
  href: string;
  label: string;
};

export type SiteMapSection = {
  title: string;
  links: SiteMapLink[];
};

export const staticSiteMapSections: SiteMapSection[] = [
  {
    title: '企業サイト',
    links: [
      { href: '/', label: '企業トップ' },
      { href: '/products', label: '自社プロダクト' },
      { href: '/tech-notes', label: '技術ノート' },
      { href: '/kakaritsuke', label: 'かかりつけ開発室' },
      { href: '/about', label: '会社情報' },
      { href: '/contact', label: 'お問い合わせ' },
      { href: '/contact/development', label: '開発相談' },
      { href: '/contact/app', label: 'アプリに関するお問い合わせ' },
      { href: '/contact/inquiry', label: 'その他のお問い合わせ' },
    ],
  },
  {
    title: 'サークル「溶けたアイス」',
    links: [
      { href: '/circle', label: 'サークルトップ' },
      { href: '/news', label: 'ニュース' },
      { href: '/works', label: '作品' },
      { href: '/games', label: 'ブラウザゲーム' },
      { href: '/games/snow-breakout', label: 'サンタ・クレースの挑戦' },
      { href: '/goods', label: 'グッズ' },
      { href: '/links', label: 'リンク集' },
      { href: '/messages', label: 'メッセージ' },
      { href: '/circle/odai-maker', label: 'お題メーカー' },
    ],
  },
  {
    title: 'プライバシーポリシー',
    links: [
      { href: '/cocoa/privacy-policy', label: 'Cocoa プライバシーポリシー' },
      { href: '/sirokuro/privacypolicy', label: 'シロクロ会計 プライバシーポリシー' },
      { href: '/Xnocount/privacypolicy', label: '「Xのいいね数を消すやつ」プライバシーポリシー' },
    ],
  },
  {
    title: 'サイト情報',
    links: [
      { href: '/sitemap', label: 'サイトマップ' },
      { href: '/content-policy', label: 'コンテンツ利用方針' },
    ],
  },
];

export function getVisibleSiteMapSections(now = new Date(), circleTestMode?: boolean): SiteMapSection[] {
  const visibleGamePaths = new Set(getVisibleBrowserGames(now, circleTestMode).map((game) => `/games/${game.id}`));
  return staticSiteMapSections.map((section) => ({
    ...section,
    links: section.links.filter((link) => !link.href.startsWith('/games/') || visibleGamePaths.has(link.href)),
  }));
}
