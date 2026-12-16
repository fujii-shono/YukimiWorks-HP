import assert from 'node:assert/strict';

const appOrigin = process.env.SALES_TEST_APP_ORIGIN || 'http://127.0.0.1:3000';
const authOrigin = process.env.SALES_TEST_AUTH_ORIGIN || 'http://127.0.0.1:9099';
const firestoreOrigin = process.env.SALES_TEST_FIRESTORE_ORIGIN || 'http://127.0.0.1:8080';
const storageOrigin = process.env.SALES_TEST_STORAGE_ORIGIN || 'http://127.0.0.1:9199';
const projectId = 'demo-yukimiworks';
const runId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
process.env.FIRESTORE_EMULATOR_HOST = new URL(firestoreOrigin).host;
const { initializeApp } = await import('firebase-admin/app');
const { getFirestore, Timestamp } = await import('firebase-admin/firestore');
const emulatorDb = getFirestore(initializeApp({ projectId }, `sales-proposal-test-${runId}`));

async function createAuthUser(label) {
  const response = await fetch(`${authOrigin}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-api-key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `${label}-${runId}@example.test`, password: 'emulator-test-password', returnSecureToken: true }),
  });
  assert.equal(response.status, 200);
  return response.json();
}

async function writeProfile(uid, role) {
  const now = Timestamp.now();
  await emulatorDb.collection('users').doc(uid).set({
    displayName: role === 'admin' ? '統合テスト管理者' : '統合テスト一般',
    plan: 'none',
    tickets: [],
    coins: 10,
    purchasedWorkIds: [],
    role,
    backAlleyConfirmed: false,
    adultConfirmed: false,
    createdAt: now,
    updatedAt: now,
  });
}

function proposalForm(overrides = {}) {
  const values = {
    companyName: `テスト株式会社 ${runId}`,
    shortSlug: 'test-company',
    destinationPath: '/kakaritsuke',
    safeSlugConfirmed: 'true',
    ...overrides,
  };
  const form = new FormData();
  Object.entries(values).forEach(([key, value]) => form.set(key, value));
  return form;
}

async function api(path, token, init = {}) {
  return fetch(`${appOrigin}${path}`, {
    ...init,
    headers: { ...init.headers, ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
}

async function setLastCountedAt(id, date) {
  await emulatorDb.collection('salesProposals').doc(id).update({ lastCountedAt: Timestamp.fromDate(date) });
}

const admin = await createAuthUser('admin');
const regular = await createAuthUser('regular');
await writeProfile(admin.localId, 'admin');
await writeProfile(regular.localId, 'user');

assert.equal((await fetch(`${appOrigin}/sales-links`)).status, 404, '未ログインの管理画面は404を返す');
assert.equal((await api('/api/sales-proposals/session', regular.idToken, { method: 'POST' })).status, 404, '一般アカウントは管理画面セッションを作れない');
const adminSessionResponse = await api('/api/sales-proposals/session', admin.idToken, { method: 'POST' });
assert.equal(adminSessionResponse.status, 200, '管理者は管理画面セッションを作れる');
const adminCookie = adminSessionResponse.headers.get('set-cookie')?.split(';', 1)[0];
assert.ok(adminCookie);
assert.equal((await fetch(`${appOrigin}/sales-links`, { headers: { cookie: adminCookie } })).status, 200, '管理者セッションで管理画面を開ける');

assert.equal((await api('/api/sales-proposals', null)).status, 401, '未ログインは一覧を取得できない');
assert.equal((await api('/api/sales-proposals', regular.idToken)).status, 403, '一般アカウントは一覧を取得できない');
assert.equal((await api('/api/sales-proposals', admin.idToken)).status, 200, '管理者は一覧を取得できる');

const externalForm = proposalForm({ destinationPath: 'https://example.com' });
assert.equal((await api('/api/sales-proposals', admin.idToken, { method: 'POST', body: externalForm })).status, 400, '外部URLは発行できない');

const hpCreateResponse = await api('/api/sales-proposals', admin.idToken, { method: 'POST', body: proposalForm() });
assert.equal(hpCreateResponse.status, 201);
const hpProposal = (await hpCreateResponse.json()).proposal;
assert.match(hpProposal.url, /^http:\/\/(?:localhost|127\.0\.0\.1):\d+\/proposal\/test-company-[A-Za-z0-9_-]{22}$/);
assert.equal((await api('/api/sales-proposals', admin.idToken, {
  method: 'POST', body: proposalForm({ shortSlug: 'duplicate-company' }),
})).status, 409, '1社につき2件目のリンクは発行できない');
const directFirestoreRead = await fetch(`${firestoreOrigin}/v1/projects/${projectId}/databases/(default)/documents/salesProposals/${hpProposal.id}`, {
  headers: { Authorization: `Bearer ${admin.idToken}` },
});
assert.equal(directFirestoreRead.status, 403, '管理者でもクライアントから営業データを直接読めない');

const firstAccess = await fetch(hpProposal.url, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 Safari/605.1.15' } });
assert.equal(firstAccess.status, 307);
assert.equal(new URL(firstAccess.headers.get('location')).pathname, '/kakaritsuke');
await fetch(hpProposal.url, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 Safari/605.1.15' } });

let list = (await (await api('/api/sales-proposals', admin.idToken)).json()).proposals;
assert.equal(list.find((item) => item.id === hpProposal.id).accessCount, 1, '短時間の連続アクセスは1回にまとめる');

await setLastCountedAt(hpProposal.id, new Date(Date.now() - 61_000));
await fetch(hpProposal.url, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 Safari/605.1.15' } });
await fetch(hpProposal.url, { redirect: 'manual', headers: { 'user-agent': 'Slackbot-LinkExpanding 1.0' } });
await fetch(hpProposal.url, { method: 'HEAD', redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 Safari/605.1.15' } });
list = (await (await api('/api/sales-proposals', admin.idToken)).json()).proposals;
assert.equal(list.find((item) => item.id === hpProposal.id).accessCount, 2, '61秒後のGETは2回目とし、BotとHEADは数えない');

assert.equal((await api(`/api/sales-proposals/${hpProposal.id}`, regular.idToken, {
  method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active: false }),
})).status, 403, '一般アカウントは更新できない');

const pdfApi = '/api/sales-proposals/' + hpProposal.id + '/pdf';
function fixture(label) {
  const stream = 'BT /F1 12 Tf 36 140 Td (' + label + ') Tj ET';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let bytes = '%PDF-1.4\n';
  const offsets = objects.map((object, index) => {
    const offset = bytes.length;
    bytes += (index + 1) + ' 0 obj\n' + object + '\nendobj\n';
    return offset;
  });
  const xref = bytes.length;
  bytes += 'xref\n0 6\n0000000000 65535 f \n' + offsets.map((offset) => String(offset).padStart(10, '0') + ' 00000 n \n').join('');
  return bytes + 'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
}

function attachPdf(token, body, contentType = 'application/pdf') {
  return api(pdfApi, token, { method: 'PUT', headers: { 'Content-Type': contentType }, body });
}

const original = fixture('First proposal');
const replacement = fixture('Updated proposal');
assert.equal((await attachPdf(null, original)).status, 401);
assert.equal((await attachPdf(regular.idToken, original)).status, 403);
assert.equal((await attachPdf(admin.idToken, '<html>fake PDF</html>')).status, 415);
assert.equal((await attachPdf(admin.idToken, new Uint8Array(3 * 1024 * 1024 + 1))).status, 413);
const attached = await attachPdf(admin.idToken, original);
assert.equal(attached.status, 200, await attached.clone().text());
const attachedProposal = (await attached.json()).proposal;
assert.equal(attachedProposal.url, hpProposal.url);
assert.equal(attachedProposal.accessCount, 2);
assert.equal(attachedProposal.pdf.size, original.length);
const pdfResponse = await fetch(hpProposal.url);
assert.equal(pdfResponse.status, 200);
assert.equal(pdfResponse.headers.get('content-type'), 'application/pdf');
assert.match(pdfResponse.headers.get('content-disposition'), /inline/);
assert.match(pdfResponse.headers.get('cache-control'), /no-store/);
assert.equal(await pdfResponse.text(), original);
const pdfVersion = (await emulatorDb.collection('salesProposals').doc(hpProposal.id).get()).data().pdfVersion;
const object = encodeURIComponent('private/sales-proposals/' + hpProposal.id + '/' + pdfVersion + '.pdf');
const privateObject = await fetch(storageOrigin + '/v0/b/' + projectId + '.appspot.com/o/' + object + '?alt=media');
assert.ok([401, 403].includes(privateObject.status), 'ストレージのPDFはサーバーを通さずに読めない');
const replaced = await attachPdf(admin.idToken, replacement);
assert.equal(replaced.status, 200);
assert.equal((await replaced.json()).proposal.url, hpProposal.url);
assert.equal(await (await fetch(hpProposal.url)).text(), replacement);
assert.equal((await api(pdfApi, regular.idToken, { method: 'DELETE' })).status, 403);
assert.equal((await api(pdfApi, admin.idToken, { method: 'DELETE' })).status, 200);
assert.equal((await fetch(hpProposal.url, { redirect: 'manual' })).status, 307);
assert.equal((await attachPdf(admin.idToken, replacement)).status, 200);

const disableResponse = await api(`/api/sales-proposals/${hpProposal.id}`, admin.idToken, {
  method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ active: false }),
});
assert.equal(disableResponse.status, 200);
assert.equal((await fetch(hpProposal.url)).status, 404, '無効化後はリンクを転送しない');

assert.equal((await api(`/api/sales-proposals/${hpProposal.id}`, regular.idToken, { method: 'DELETE' })).status, 403, '一般アカウントは削除できない');
assert.equal((await api(`/api/sales-proposals/${hpProposal.id}`, admin.idToken, { method: 'DELETE' })).status, 204, '管理者は削除できる');
list = (await (await api('/api/sales-proposals', admin.idToken)).json()).proposals;
assert.equal(list.some((item) => item.id === hpProposal.id), false, '削除したリンクは一覧から消える');
assert.equal((await api('/api/sales-proposals', admin.idToken, {
  method: 'POST', body: proposalForm({ shortSlug: 'reissued-company' }),
})).status, 201, '削除後は同じ会社へ再発行できる');

console.log('営業リンクのEmulator統合テストが成功しました。');

