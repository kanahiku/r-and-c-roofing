import { resolveContentImage } from '../../sanity/image';
import type { BlogContentBlock } from '../types';
import {
  FAQ_CONCLUSION_REGEX,
  FAQ_HEADING_REGEX,
  type SanityPortableBlock,
  detectCtaButton,
  escapeHtml,
  portableBlockText,
  spansToHtml,
} from './portableSpans';

export function portableTextToContentBlocks(body: SanityPortableBlock[] | null | undefined): BlogContentBlock[] {
  if (!Array.isArray(body)) return [];

  const result: BlogContentBlock[] = [];

  // Buffer for consecutive list items of the same type
  let listBuffer: { _key: string; html: string; level: number }[] = [];
  let listType: 'bullet' | 'number' | null = null;
  let listStartKey = '';

  function flushList() {
    if (!listBuffer.length || !listType) return;
    result.push({ _type: 'list', _key: `list-${listStartKey}`, listType, items: listBuffer });
    listBuffer = [];
    listType = null;
    listStartKey = '';
  }

  // Buffer for explicit faqItem blocks
  let faqBuffer: { _key?: string; question: string; answer: string }[] = [];
  let faqStartKey = '';

  function flushFaq() {
    if (!faqBuffer.length) return;
    result.push({
      _type: 'faq',
      _key: `faq-${faqStartKey}`,
      items: faqBuffer,
    });
    faqBuffer = [];
    faqStartKey = '';
  }

  // State for FAQ section authored under an FAQ H2
  let inFaqSection = false;
  let faqSectionStartKey = '';
  let faqSectionItems: { _key?: string; question: string; answer: string }[] = [];

  function flushFaqSection() {
    if (!faqSectionItems.length) {
      inFaqSection = false;
      return;
    }
    result.push({
      _type: 'faq',
      _key: `faq-section-${faqSectionStartKey}`,
      items: faqSectionItems,
    });
    faqSectionItems = [];
    inFaqSection = false;
    faqSectionStartKey = '';
  }

  body.forEach((block, index) => {
    const key = block._key || `block-${index}`;

    // ── Explicit Button / CTA ─────────────────────────────────────────────────
    if (block._type === 'button' || block._type === 'ctaButton') {
      flushList();
      flushFaq();
      flushFaqSection();
      const btn = detectCtaButton(block);
      if (btn) {
        result.push({ _type: 'button', _key: key, ...btn });
      }
      return;
    }

    // ── Explicit FAQ item ─────────────────────────────────────────────────────
    if (block._type === 'faqItem') {
      flushList();
      if (inFaqSection) {
        if (block.question?.trim() && block.answer?.trim()) {
          faqSectionItems.push({
            _key: key,
            question: block.question.trim(),
            answer: block.answer.trim(),
          });
        }
        return;
      }
      if (!faqBuffer.length) {
        faqStartKey = key;
      }
      if (block.question?.trim() && block.answer?.trim()) {
        faqBuffer.push({
          _key: key,
          question: block.question.trim(),
          answer: block.answer.trim(),
        });
      }
      return;
    }

    // ── Image ─────────────────────────────────────────────────────────────────
    if (block._type === 'image') {
      flushList();
      flushFaq();
      flushFaqSection();
      const image = resolveContentImage({
        src: block.src,
        alt: block.alt,
        crop: block.crop,
        hotspot: block.hotspot,
        asset: block.asset,
      });
      if (!image?.src) return;
      const caption = typeof block.caption === 'string' ? block.caption.trim() : '';
      result.push({ _type: 'image', _key: key, image, ...(caption ? { caption } : {}) });
      return;
    }

    // ── Table ─────────────────────────────────────────────────────────────────
    if (block._type === 'table') {
      flushList();
      flushFaq();
      flushFaqSection();
      let headerRow = (block.headerRow ?? []).filter(Boolean);
      let rawRows = block.rows ?? [];
      if (
        headerRow.length < 2 &&
        rawRows.length > 0 &&
        Array.isArray(rawRows[0]?.cells) &&
        rawRows[0].cells.length >= 2
      ) {
        headerRow = rawRows[0].cells;
        rawRows = rawRows.slice(1);
      }
      if (headerRow.length < 2) return;
      result.push({
        _type: 'table',
        _key: key,
        ...(block.caption ? { caption: block.caption } : {}),
        headerRow,
        rows: rawRows.map((row, ri) => ({
          _key: row._key || `row-${ri}`,
          cells: row.cells ?? [],
        })),
      });
      return;
    }

    // ── Callout ───────────────────────────────────────────────────────────────
    if (block._type === 'callout') {
      flushList();
      flushFaq();
      flushFaqSection();
      if (!block.text?.trim()) return;
      const calloutType = (['tip', 'info', 'warning', 'note'] as const).includes(
        block.calloutType as 'tip' | 'info' | 'warning' | 'note'
      )
        ? (block.calloutType as 'tip' | 'info' | 'warning' | 'note')
        : 'note';
      result.push({ _type: 'callout', _key: key, calloutType, text: block.text.trim() });
      return;
    }

    // ── Standard block ────────────────────────────────────────────────────────
    if (block._type !== 'block') return;

    // Check if the standard block is a standalone CTA button link
    const cta = detectCtaButton(block);
    if (cta) {
      flushList();
      flushFaq();
      flushFaqSection();
      result.push({ _type: 'button', _key: key, ...cta });
      return;
    }

    const text = portableBlockText(block).trim();
    if (!text) return;

    const html = spansToHtml(block.children, block.markDefs) || escapeHtml(text);

    // Headings
    if (block.style === 'h1' || block.style === 'h2') {
      flushList();
      flushFaq();
      flushFaqSection();
      result.push({
        _type: 'heading',
        _key: key,
        level: 2,
        text,
        ...(html.includes('<') ? { html } : {}),
      });

      if (FAQ_HEADING_REGEX.test(text)) {
        inFaqSection = true;
        faqSectionStartKey = key;
      }
      return;
    }
    if (block.style === 'h3' || block.style === 'h4') {
      flushList();
      flushFaq();

      if (inFaqSection) {
        faqSectionItems.push({ _key: key, question: text, answer: '' });
        return;
      }

      flushFaqSection();
      result.push({
        _type: 'heading',
        _key: key,
        level: 3,
        text,
        ...(html.includes('<') ? { html } : {}),
      });
      return;
    }

    // List items (must run before inFaqSection so pure bulleted lists under
    // "Questions to Ask..." headings render as <ul>/<ol>, not empty accordions)
    if (block.listItem === 'bullet' || block.listItem === 'number') {
      flushFaq();
      if (inFaqSection && faqSectionItems.length > 0) {
        const last = faqSectionItems[faqSectionItems.length - 1];
        last.answer = last.answer ? `${last.answer}<br>• ${html}` : `• ${html}`;
        return;
      }
      if (listType !== block.listItem) {
        flushList();
        listType = block.listItem;
        listStartKey = key;
      }
      listBuffer.push({ _key: key, html, level: block.level ?? 1 });
      return;
    }

    // Check for FAQ question & answer under FAQ section
    if (inFaqSection) {
      flushList();
      flushFaq();

      let hasBold = false;
      let hasNonBoldText = false;
      for (const c of block.children ?? []) {
        const marks = c.marks ?? [];
        if (marks.includes('strong')) {
          hasBold = true;
        } else if ((c.text ?? '').trim().length > 0) {
          hasNonBoldText = true;
        }
      }
      const isAllBold = hasBold && !hasNonBoldText;
      const isQuestion = isAllBold || text.endsWith('?');

      if (isQuestion) {
        faqSectionItems.push({ _key: key, question: text, answer: '' });
        return;
      }
      if (faqSectionItems.length > 0) {
        if (FAQ_CONCLUSION_REGEX.test(text)) {
          flushFaqSection();
          result.push({
            _type: 'paragraph',
            _key: key,
            text,
            html,
            ...(block.style === 'blockquote' ? { quote: true } : {}),
          });
          return;
        }

        const last = faqSectionItems[faqSectionItems.length - 1];
        last.answer = last.answer ? `${last.answer}<br><br>${html}` : html;
        return;
      }

      // Intro copy before the first question stays visible, and the FAQ section stays open.
      result.push({
        _type: 'paragraph',
        _key: key,
        text,
        html,
        ...(block.style === 'blockquote' ? { quote: true } : {}),
      });
      return;
    }

    // Paragraph / blockquote
    flushList();
    flushFaq();
    flushFaqSection();
    result.push({
      _type: 'paragraph',
      _key: key,
      text,
      html,
      ...(block.style === 'blockquote' ? { quote: true } : {}),
    });
  });

  flushList();
  flushFaq();
  flushFaqSection();
  return result;
}

export function portableTextToParagraphs(body: SanityPortableBlock[] | null | undefined): string[] {
  return portableTextToContentBlocks(body)
    .filter((block): block is Extract<BlogContentBlock, { _type: 'paragraph' }> => block._type === 'paragraph')
    .map((block) => block.text); // plain text only — used for excerpts and lead paragraphs
}
