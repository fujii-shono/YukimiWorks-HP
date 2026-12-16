export type SalesProposalLinkType = 'hp' | 'pdf';
export type SalesProposalViewStatus = 'unconfirmed' | 'once' | 'likely-viewed';

export type SalesProposalRecord = {
  id: string;
  companyName: string;
  shortSlug: string;
  linkType: SalesProposalLinkType;
  destinationPath: string | null;
  pdf: { size: number; updatedAt: string | null } | null;
  active: boolean;
  accessCount: number;
  lastAccessedAt: string | null;
  issuedAt: string;
  createdAt: string;
  updatedAt: string;
  url: string;
};

export function getSalesProposalViewStatus(accessCount: number): SalesProposalViewStatus {
  if (accessCount <= 0) return 'unconfirmed';
  if (accessCount === 1) return 'once';
  return 'likely-viewed';
}

export const salesProposalViewStatusLabels: Record<SalesProposalViewStatus, string> = {
  unconfirmed: '未確認',
  once: '1回アクセス',
  'likely-viewed': '2回以上・閲覧の可能性あり',
};

export type SalesProposalFilters = {
  search: string;
  linkType: 'all' | SalesProposalLinkType;
  viewStatus: 'all' | SalesProposalViewStatus;
  activeOnly: boolean;
};

export function filterAndGroupSalesProposals(proposals: SalesProposalRecord[], filters: SalesProposalFilters) {
  const normalizedSearch = filters.search.trim().toLocaleLowerCase('ja');
  const filtered = proposals.filter((proposal) => {
    if (normalizedSearch && !proposal.companyName.toLocaleLowerCase('ja').includes(normalizedSearch)) return false;
    if (filters.linkType !== 'all' && proposal.linkType !== filters.linkType) return false;
    if (filters.viewStatus !== 'all' && getSalesProposalViewStatus(proposal.accessCount) !== filters.viewStatus) return false;
    if (filters.activeOnly && !proposal.active) return false;
    return true;
  });
  const groups = new Map<string, SalesProposalRecord[]>();
  filtered.forEach((proposal) => groups.set(proposal.companyName, [...(groups.get(proposal.companyName) || []), proposal]));
  return [...groups.entries()]
    .map(([companyName, links]) => ({
      companyName,
      links: links.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt)),
    }))
    .sort((left, right) => right.links[0].updatedAt.localeCompare(left.links[0].updatedAt));
}

