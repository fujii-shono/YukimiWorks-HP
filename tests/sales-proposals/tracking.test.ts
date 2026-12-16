import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error Nodeの型除去実行でTypeScriptソースを直接テストするため拡張子が必要。
import { isAutomatedProposalRequest, isShortIntervalProposalAccess, proposalAccessStatus } from '../../lib/sales-proposals/tracking.ts';
// @ts-expect-error Nodeの型除去実行でTypeScriptソースを直接テストするため拡張子が必要。
import { filterAndGroupSalesProposals, type SalesProposalRecord } from '../../lib/sales-proposals/types.ts';

test('アクセス回数を3段階の表示状態へ変換する', () => {
  assert.equal(proposalAccessStatus(0), 'unconfirmed');
  assert.equal(proposalAccessStatus(1), 'once');
  assert.equal(proposalAccessStatus(2), 'likely-viewed');
  assert.equal(proposalAccessStatus(5), 'likely-viewed');
});

test('HEAD、既知Bot、リンクプレビューを除外する', () => {
  assert.equal(isAutomatedProposalRequest('HEAD', new Headers({ 'user-agent': 'Mozilla/5.0' })), true);
  assert.equal(isAutomatedProposalRequest('GET', new Headers({ 'user-agent': 'Slackbot-LinkExpanding 1.0' })), true);
  assert.equal(isAutomatedProposalRequest('GET', new Headers({ 'user-agent': 'Mozilla/5.0', purpose: 'preview' })), true);
  assert.equal(isAutomatedProposalRequest('GET', new Headers({ 'user-agent': 'Mozilla/5.0 Safari/605.1.15' })), false);
});

test('60秒未満の連続アクセスだけを除外する', () => {
  const now = 1_000_000;
  assert.equal(isShortIntervalProposalAccess(now, null), false);
  assert.equal(isShortIntervalProposalAccess(now, now - 59_999), true);
  assert.equal(isShortIntervalProposalAccess(now, now - 60_000), false);
});

const baseProposal: SalesProposalRecord = {
  id: 'sample', companyName: '雪見商事', shortSlug: 'yukimi', linkType: 'hp',
  destinationPath: '/', pdf: null, active: true, accessCount: 0, lastAccessedAt: null,
  issuedAt: '2026-12-16T00:00:00.000Z', createdAt: '2026-12-16T00:00:00.000Z', updatedAt: '2026-12-16T00:00:00.000Z', url: 'https://example.test/proposal/sample',
};

test('会社名、種別、閲覧状況の絞り込みを組み合わせる', () => {
  const proposals: SalesProposalRecord[] = [
    baseProposal,
    { ...baseProposal, id: 'viewed', companyName: '北海道工業', accessCount: 2 },
  ];
  const groups = filterAndGroupSalesProposals(proposals, {
    search: '北海', linkType: 'hp', viewStatus: 'likely-viewed', activeOnly: false,
  });
  assert.deepEqual(groups.map((group) => group.companyName), ['北海道工業']);
});

test('有効なリンクのみ表示で無効化済みを除外する', () => {
  const proposals: SalesProposalRecord[] = [
    baseProposal,
    { ...baseProposal, id: 'disabled', companyName: '無効化済み社', active: false },
  ];
  const groups = filterAndGroupSalesProposals(proposals, {
    search: '', linkType: 'all', viewStatus: 'all', activeOnly: true,
  });
  assert.deepEqual(groups.map((group) => group.companyName), ['雪見商事']);
});

