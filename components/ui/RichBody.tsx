import { Fragment, type ReactNode } from 'react';
import Image from 'next/image';
import { RestrictedLink as Link } from '@/components/ui/RestrictedLink';
import { getLinkPreview, type LinkPreview } from '@/lib/linkPreview';
import { cn, isSafeLinkHref } from '@/lib/format';

/* eslint-disable @next/next/no-img-element -- OGP画像は任意の外部ドメインから取得するため */

export type RichBodySegment =
  | { type: 'text'; value: string }
  | { type: 'strikethrough'; value: string }
  | { type: 'link'; label: string; href: string }
  | { type: 'media'; src: string; mediaType: 'image' | 'video'; alt?: string };

const URL_PATTERN = /(https?:\/\/[^\s<>"']+)/g;
const TRAILING_URL_PUNCTUATION = /[.,!?;:、。！？）\)\]\}]+$/;

function getUrl(value: string) {
  return value.replace(TRAILING_URL_PUNCTUATION, '');
}

function getUrls(segments: RichBodySegment[]) {
  const urls = segments.flatMap((segment) => {
    if (segment.type !== 'text') return [];
    return segment.value.match(URL_PATTERN)?.map(getUrl).filter(Boolean) ?? [];
  });
  return [...new Set(urls)];
}

function LinkPreviewCard({ preview }: { preview: LinkPreview }) {
  return (
    <a href={preview.url} target="_blank" rel="noopener noreferrer" className="diary-link-preview">
      {preview.image ? <img src={preview.image} alt="" className="diary-link-preview-image" /> : null}
      <span className="diary-link-preview-body">
        {preview.title ? <strong>{preview.title}</strong> : null}
        {preview.description ? <span>{preview.description}</span> : null}
        <small>{new URL(preview.url).hostname}</small>
      </span>
    </a>
  );
}

const INLINE_PATTERN = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\([^\s)]+\)|https?:\/\/[^\s<>"']+)/g;

function InlineText({ value }: { value: string }) {
  const nodes: ReactNode[] = [];
  let offset = 0;
  for (const match of value.matchAll(INLINE_PATTERN)) {
    const index = match.index ?? 0;
    if (index > offset) nodes.push(value.slice(offset, index));
    const token = match[0];
    if (token.startsWith('**')) nodes.push(<strong key={index}>{token.slice(2, -2)}</strong>);
    else if (token.startsWith('*')) nodes.push(<em key={index}>{token.slice(1, -1)}</em>);
    else if (token.startsWith('[')) {
      const parts = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      nodes.push(parts && isSafeLinkHref(parts[2]) ? <a key={index} href={parts[2]} target="_blank" rel="noopener noreferrer">{parts[1]}</a> : token);
    } else {
      const url = getUrl(token);
      nodes.push(<a key={index} href={url} target="_blank" rel="noopener noreferrer">{url}</a>, token.slice(url.length));
    }
    offset = index + token.length;
  }
  if (offset < value.length) nodes.push(value.slice(offset));
  return <>{nodes.map((node, index) => (
    <Fragment key={index}>
      {typeof node === 'string'
        ? node.split('\n').map((line, lineIndex, lines) => <Fragment key={lineIndex}>{line}{lineIndex < lines.length - 1 ? <br /> : null}</Fragment>)
        : node}
    </Fragment>
  ))}</>;
}

type TocHeading = { id: string; label: string };

function ArticleToc({ headings }: { headings: TocHeading[] }) {
  if (!headings.length) return null;
  return (
    <nav className="article-toc" aria-label="目次">
      <h2>目次</h2>
      <ol>{headings.map((heading) => <li key={heading.id}><a href={`#${heading.id}`}>{heading.label}</a></li>)}</ol>
    </nav>
  );
}

function TextSegment({ value, previews, segmentIndex, headingIds, headings }: { value: string; previews: Map<string, LinkPreview>; segmentIndex: number; headingIds: Map<string, string>; headings: TocHeading[] }) {
  const lines = value.split('\n');
  const output: ReactNode[] = [];
  let index = 0;
  const renderParagraph = (text: string, key: string, align?: string) => {
    output.push(<p key={key} className={align ? `rich-text-align-${align}` : undefined}><InlineText value={text} /></p>);
    for (const url of text.match(URL_PATTERN)?.map(getUrl).filter(Boolean) ?? []) {
      const preview = previews.get(url);
      if (preview) output.push(<LinkPreviewCard key={`${key}-${url}`} preview={preview} />);
    }
  };

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) { index += 1; continue; }
    const alignment = /^:::(left|center|right)$/.exec(line.trim());
    if (alignment) {
      const aligned: string[] = [];
      index += 1;
      while (index < lines.length && lines[index].trim() !== ':::') aligned.push(lines[index++]);
      index += 1;
      renderParagraph(aligned.join('\n'), `align-${index}`, alignment[1]);
      continue;
    }
    if (/^##\s+/.test(line)) {
      output.push(<h3 id={headingIds.get(`${segmentIndex}:${index}`)} key={`heading-${index}`}><InlineText value={line.replace(/^##\s+/, '')} /></h3>);
      index += 1;
      continue;
    }
    if (line.trim() === '[[toc]]') {
      if (headings.length) output.push(<ArticleToc key={`toc-${index}`} headings={headings} />);
      index += 1;
      continue;
    }
    if (line.trim() === '---') {
      output.push(<hr key={`divider-${index}`} />);
      index += 1;
      continue;
    }
    if (/^-\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^-\s+/.test(lines[index])) items.push(lines[index++].replace(/^-\s+/, ''));
      output.push(<ul key={`ul-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}><InlineText value={item} /></li>)}</ul>);
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index])) items.push(lines[index++].replace(/^\d+\.\s+/, ''));
      output.push(<ol key={`ol-${index}`}>{items.map((item, itemIndex) => <li key={itemIndex}><InlineText value={item} /></li>)}</ol>);
      continue;
    }
    const paragraph: string[] = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !/^(##\s+|---$|-\s+|\d+\.\s+|:::(left|center|right)$|\[\[toc\]\]$)/.test(lines[index].trim())) paragraph.push(lines[index++]);
    renderParagraph(paragraph.join('\n'), `paragraph-${index}`);
  }
  return <>{output}</>;
}

export async function RichBody({ body, className }: { body: RichBodySegment[] | string; className?: string }) {
  const segments: RichBodySegment[] = typeof body === 'string' ? [{ type: 'text', value: body }] : body;
  const previewEntries = await Promise.all(getUrls(segments).map(async (url) => ({ url, preview: await getLinkPreview(url) })));
  const previews = new Map(previewEntries.filter((entry): entry is { url: string; preview: LinkPreview } => entry.preview !== null).map((entry) => [entry.url, entry.preview]));
  const headingIds = new Map<string, string>();
  const usedHeadingIds = new Set<string>();
  const headings = segments.flatMap((segment, segmentIndex) => {
    if (segment.type !== 'text') return [];
    return segment.value.split('\n').flatMap((line, lineIndex) => {
      if (!/^##\s+/.test(line)) return [];
      const label = line.replace(/^##\s+/, '').replace(/\*+/g, '').trim();
      if (!label) return [];
      const base = label.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || `heading-${segmentIndex + 1}-${lineIndex + 1}`;
      let id = base;
      let suffix = 2;
      while (usedHeadingIds.has(id)) id = `${base}-${suffix++}`;
      usedHeadingIds.add(id);
      headingIds.set(`${segmentIndex}:${lineIndex}`, id);
      return [{ id, label }];
    });
  });

  return (
    <div className={cn('detail-body', className)}>
      {segments.map((segment, index) => {
        if (segment.type === 'text') return <TextSegment key={index} value={segment.value} previews={previews} segmentIndex={index} headingIds={headingIds} headings={headings} />;
        if (segment.type === 'strikethrough') return <p key={index} className="detail-body-strikethrough">{segment.value}</p>;
        if (segment.type === 'link') {
          if (!isSafeLinkHref(segment.href)) return null;
          return (
            <p key={index}><Link href={segment.href} target="_blank" rel="noopener noreferrer">{segment.label}</Link></p>
          );
        }
        return segment.mediaType === 'image' ? (
          <Image key={index} src={segment.src} alt={segment.alt ?? ''} width={800} height={450} className="detail-media" />
        ) : (
          <video key={index} src={segment.src} controls className="detail-media" />
        );
      })}
    </div>
  );
}
