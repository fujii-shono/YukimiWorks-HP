import { NextResponse } from 'next/server';
import { corporateProposalDestinationPaths } from '@/data/corporateProposalDestinations';
import { getActiveSalesProposal, readActiveSalesProposalPdf, recordSalesProposalAccess } from '@/lib/sales-proposals/server';
import { isAutomatedProposalRequest } from '@/lib/sales-proposals/tracking';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const privateHeaders = {
  'Cache-Control': 'private, no-store, max-age=0',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Referrer-Policy': 'no-referrer',
};

function notFound() {
  return new NextResponse('リンクが見つからないか、無効化されています。', {
    status: 404,
    headers: { ...privateHeaders, 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

async function resolveProposal(request: Request, slug: string) {
  const proposal = await getActiveSalesProposal(slug);
  if (!proposal) return notFound();

  const recordAccess = async () => {
    if (isAutomatedProposalRequest(request.method, request.headers)) return;
    try {
      await recordSalesProposalAccess(proposal.id);
    } catch (error) {
      console.error('[sales-proposals] Failed to record an access.', error);
    }
  };

  if (proposal.pdfVersion) {
    const headers = {
      ...privateHeaders,
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'inline; filename="proposal.pdf"',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "frame-ancestors 'none'",
    };
    if (request.method === 'HEAD') {
      return new NextResponse(null, { headers: { ...headers, 'Content-Length': String(proposal.pdfSize ?? 0) } });
    }
    const bytes = await readActiveSalesProposalPdf(proposal.id, proposal.pdfVersion);
    if (!bytes) return notFound();
    await recordAccess();
    return new NextResponse(bytes, { headers: { ...headers, 'Content-Length': String(bytes.byteLength) } });
  }

  if (proposal.linkType !== 'hp' || !proposal.destinationPath || !corporateProposalDestinationPaths.has(proposal.destinationPath)) return notFound();
  await recordAccess();
  const response = NextResponse.redirect(new URL(proposal.destinationPath, request.url), 307);
  Object.entries(privateHeaders).forEach(([key, value]) => response.headers.set(key, value));
  return response;
}

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return resolveProposal(request, slug);
}

export async function HEAD(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return resolveProposal(request, slug);
}

