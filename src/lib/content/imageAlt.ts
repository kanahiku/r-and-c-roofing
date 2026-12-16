/**
 * Fills empty image alt text with the nearest heading so no content image ships without alt.
 * Editors can still set real alt text in Sanity; this only applies when it is empty.
 */
const plain = (value: unknown): string =>
  typeof value === 'string'
    ? value
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    : '';

const headingOf = (node: Record<string, unknown>): string =>
  plain(node.heading) ||
  plain(node.title) ||
  [plain(node.titleLine1), plain(node.titleLine2)].filter(Boolean).join(' ');

export function fillImageAlts<T>(value: T, fallback = ''): T {
  if (Array.isArray(value)) return value.map((item) => fillImageAlts(item, fallback)) as T;
  if (!value || typeof value !== 'object') return value;

  const node = value as Record<string, unknown>;
  const local = headingOf(node) || fallback;
  const out: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(node)) out[key] = fillImageAlts(child, local);

  if (typeof node.src === 'string' && node.src.trim() && 'alt' in node && !plain(node.alt) && local) {
    out.alt = local;
  }
  return out as T;
}
