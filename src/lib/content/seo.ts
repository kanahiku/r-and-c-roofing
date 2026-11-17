import type { MetaData } from '~/types';
import type { SeoMeta } from './types';

/** GROQ fields for the shared Studio `seo` object. */
export const SEO_FIELDS = /* groq */ `
  title, description, canonical, noIndex, ogTitle, ogDescription,
  "ogImage": ogImage.asset->url,
  schemaMode, schemaOverride
`;

export const SEO_PROJECTION = /* groq */ `"meta": meta { ${SEO_FIELDS} }`;

/** Converts the Sanity SEO panel into the `metadata` prop for Layout. */
export function seoToMetadata(meta: SeoMeta | null | undefined): MetaData {
  if (!meta) return {};
  const out: MetaData = { title: meta.title, description: meta.description };
  if (meta.canonical) out.canonical = meta.canonical;
  if (meta.noIndex) out.robots = { index: false, follow: false };

  const title = meta.ogTitle || undefined;
  const description = meta.ogDescription || undefined;
  if (title || description || meta.ogImage) {
    out.openGraph = {
      ...(meta.ogImage ? { images: [{ url: meta.ogImage, width: 1200, height: 630 }] } : {}),
      ...(title || description ? { title, description } : {}),
    } as MetaData['openGraph'];
  }

  if (meta.schemaMode && meta.schemaMode !== 'auto' && meta.schemaOverride?.trim()) {
    out.schemaOverride = meta.schemaOverride;
    out.schemaOverrideMode = meta.schemaMode;
  }
  return out;
}
