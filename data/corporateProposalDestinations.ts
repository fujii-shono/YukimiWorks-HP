import { corporateProducts } from '@/data/corporateProducts';

export const corporateProposalDestinations = [
  { path: '/', label: '会社トップ' },
  { path: '/products', label: '自社プロダクト一覧' },
  ...corporateProducts.map((product) => ({ path: `/products/${product.id}`, label: product.title })),
  { path: '/kakaritsuke', label: 'かかりつけ開発室' },
  { path: '/tech-notes', label: '技術ノート' },
  { path: '/about', label: '会社情報' },
  { path: '/contact/development', label: '開発相談' },
] as const;

export const corporateProposalDestinationPaths = new Set<string>(
  corporateProposalDestinations.map((destination) => destination.path),
);

