import { type SanityImageFields } from '../../sanity/image';

export type SanityMarkDef = {
  _type: string;
  _key: string;
  href?: string;
  blank?: boolean;
};

export type SanitySpan = {
  _type: string;
  _key?: string;
  text?: string;
  marks?: string[];
};

export type SanityPortableBlock = {
  _type?: string;
  _key?: string;
  style?: string;
  listItem?: 'bullet' | 'number';
  level?: number;
  children?: SanitySpan[];
  markDefs?: SanityMarkDef[];
  // image fields
  src?: string;
  alt?: string;
  caption?: string;
  // table fields
  headerRow?: string[];
  rows?: Array<{ _key?: string; cells?: string[] }>;
  // callout fields (projected as calloutType from the "type" Sanity field)
  calloutType?: string;
  text?: string;
  // button fields
  href?: string;
  variant?: 'ghost-light' | 'primary';
  // faq fields
  question?: string;
  answer?: string;
} & SanityImageFields;

export function portableBlockText(block: SanityPortableBlock): string {
  return Array.isArray(block.children) ? block.children.map((child) => child.text ?? '').join('') : '';
}

export function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function spansToHtml(children: SanitySpan[] | undefined, markDefs: SanityMarkDef[] | undefined): string {
  if (!Array.isArray(children)) return '';
  const defsMap = new Map((markDefs ?? []).map((d) => [d._key, d]));

  return children
    .map((span) => {
      if (span._type !== 'span') return '';
      const text = span.text ?? '';
      // Safe pass-through for embedded Google Maps iframes with enforced lazy loading
      if (text.trim().startsWith('<iframe') && text.trim().endsWith('</iframe>')) {
        let iframeHtml = text.trim();
        if (!iframeHtml.includes('loading=')) {
          iframeHtml = iframeHtml.replace('<iframe', '<iframe loading="lazy"');
        }
        return iframeHtml;
      }
      let html = escapeHtml(text);
      for (const mark of span.marks ?? []) {
        const def = defsMap.get(mark);
        if (def?._type === 'link') {
          const targetAttr = def.blank !== false ? ' target="_blank" rel="noopener noreferrer"' : '';
          html = `<a href="${escapeHtml(def.href ?? '')}"${targetAttr}>${html}</a>`;
        } else if (mark === 'strong') {
          html = `<strong>${html}</strong>`;
        } else if (mark === 'em') {
          html = `<em>${html}</em>`;
        } else if (mark === 'underline') {
          html = `<u>${html}</u>`;
        } else if (mark === 'strike-through') {
          html = `<s>${html}</s>`;
        } else if (mark === 'code') {
          html = `<code>${html}</code>`;
        }
      }
      return html;
    })
    .join('');
}

export const CTA_DIRECTIVE_REGEX =
  /^\s*(?:\((?:create a )?cta button\)|\[(?:insert )?cta button(?::\s*|\s+)?\])\s*(.*)$/i;
export const FAQ_HEADING_REGEX =
  /frequently asked|faqs?$|^faq\b|what homeowners most often want to know|questions homeowners ask|common questions|questions to ask/i;
export const FAQ_CONCLUSION_REGEX =
  /\b(?:these|those)\s+questions\b|^(?:in conclusion|to summarize|summary:|final thoughts|takeaway:)/i;

export function detectCtaButton(
  block: SanityPortableBlock
): { text: string; href: string; variant?: 'ghost-light' | 'primary' } | null {
  if (block._type === 'button' || block._type === 'ctaButton') {
    if (block.text?.trim() && block.href?.trim()) {
      return {
        text: block.text.trim(),
        href: block.href.trim(),
        variant: block.variant === 'primary' ? 'primary' : 'ghost-light',
      };
    }
    return null;
  }

  if (block._type !== 'block' || (block.style && block.style !== 'normal')) {
    return null;
  }

  // Fast path: if there are no markDefs, this paragraph cannot contain a link
  const markDefs = block.markDefs;
  if (!markDefs || markDefs.length === 0) return null;

  const children = block.children ?? [];
  const linkDefs = new Map(markDefs.filter((d) => d._type === 'link' && d.href).map((d) => [d._key, d.href as string]));

  if (linkDefs.size === 0) return null;

  const fullText = portableBlockText(block).trim();
  if (!fullText) return null;

  // Check for author directives like (Create a CTA button) Text, (CTA Button) Text, [Insert CTA Button: Text]
  const directiveMatch = fullText.match(CTA_DIRECTIVE_REGEX);
  const rawTarget = directiveMatch ? directiveMatch[1].trim() : fullText;
  const targetText = rawTarget.replace(/^\[+|\]+$/g, '').trim();

  // Find all spans marked with a link
  const linkSpans = children.filter((c) => (c.marks ?? []).some((m) => linkDefs.has(m)));
  const linkText = linkSpans
    .map((c) => c.text ?? '')
    .join('')
    .replace(/^\[+|\]+$/g, '')
    .trim();

  // If the link text matches the entire non-whitespace text (or targetText from directive)
  if (linkText && (linkText === targetText || (directiveMatch && targetText.length === 0))) {
    const firstLinkMark = linkSpans.flatMap((c) => c.marks ?? []).find((m) => linkDefs.has(m));
    const href = firstLinkMark ? linkDefs.get(firstLinkMark) : undefined;
    if (href) {
      return {
        text: linkText || targetText,
        href,
        variant: 'ghost-light',
      };
    }
  }

  return null;
}
