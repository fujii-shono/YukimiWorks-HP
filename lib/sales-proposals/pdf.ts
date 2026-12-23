export const SALES_PDF_MAX_BYTES = 3 * 1024 * 1024;
export const SALES_PDF_MEDIA_TYPE = 'application/pdf';

export class SalesPdfInputError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function readSalesPdfUpload(request: Request): Promise<Buffer> {
  if (request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== SALES_PDF_MEDIA_TYPE) {
    throw new SalesPdfInputError('PDFファイルを選択してください。', 415);
  }
  const tooLarge = () => new SalesPdfInputError('PDFは3 MB以内にしてください。', 413);
  if (Number(request.headers.get('content-length')) > SALES_PDF_MAX_BYTES) throw tooLarge();
  const reader = request.body?.getReader();
  if (!reader) throw new SalesPdfInputError('PDFがありません。', 400);

  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    for (;;) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > SALES_PDF_MAX_BYTES) {
        await reader.cancel().catch(() => undefined);
        throw tooLarge();
      }
      chunks.push(part.value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = Buffer.concat(chunks, size);
  const header = bytes.subarray(0, 10).toString('latin1');
  const tail = bytes.subarray(-1024).toString('latin1');
  if (!/^%PDF-\d\.\d[\r\n]/.test(header) || !/%%EOF[\x00\t\n\f\r ]*$/.test(tail)) {
    throw new SalesPdfInputError('PDFの形式を確認できませんでした。', 415);
  }
  return bytes;
}
