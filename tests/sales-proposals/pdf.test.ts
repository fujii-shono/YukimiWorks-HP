import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-expect-error Nodeの型除去実行でTypeScriptソースを直接テストするため拡張子が必要。
import { readSalesPdfUpload, SALES_PDF_MAX_BYTES, SalesPdfInputError } from '../../lib/sales-proposals/pdf.ts';

function request(body: BodyInit, contentType = 'application/pdf') {
  return new Request('http://localhost', { method: 'PUT', headers: { 'Content-Type': contentType }, body });
}

function status(expected: number) {
  return (error: unknown) => error instanceof SalesPdfInputError && error.status === expected;
}

test('PDFのバイト列をそのまま保存に渡す', async () => {
  const body = '%PDF-1.7\nsource\n%%EOF\r\n';
  assert.equal((await readSalesPdfUpload(request(body))).toString(), body);
});

test('MIME、PDFヘッダー、EOFを確認する', async () => {
  await assert.rejects(readSalesPdfUpload(request('plain', 'text/plain')), status(415));
  await assert.rejects(readSalesPdfUpload(request('<html>%%EOF')), status(415));
  await assert.rejects(readSalesPdfUpload(request('%PDF-1.7\ntruncated')), status(415));
});

test('Content-Lengthがなくても実サイズで上限を適用する', async () => {
  await assert.rejects(readSalesPdfUpload(request(new Uint8Array(SALES_PDF_MAX_BYTES + 1))), status(413));
});
