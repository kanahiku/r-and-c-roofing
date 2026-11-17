import { sanityClient } from '../../sanity/client';

export interface SitemapContentEntry {
  path: string;
  lastmod?: string;
}

export const SITEMAP_BLOG_POSTS_QUERY = /* groq */ `
  *[_type == "blogPost" && !(_id in path("drafts.**")) && defined(slug.current)]{
    "slug": slug.current,
    _updatedAt,
    publishDate
  }
`;

export const SITEMAP_SERVICE_PAGES_QUERY = /* groq */ `
  *[_type == "servicePage" && !(_id in path("drafts.**")) && defined(slug.current)]{
    "slug": slug.current,
    _updatedAt
  }
`;

export const SITEMAP_SINGLETON_PAGES_QUERY = /* groq */ `
  *[_id in ["singleton-home", "singleton-contact", "singleton-reviews", "singleton-service-areas"]]{
    _id,
    _updatedAt
  }
`;

export const SINGLETON_PAGE_PATHS: Record<string, string> = {
  'singleton-home': '/',
  'singleton-contact': '/contact',
  'singleton-reviews': '/reviews',
  'singleton-service-areas': '/service-areas',
};

export async function getSanitySitemapContent(): Promise<SitemapContentEntry[]> {
  const [blogs, services, singletons] = await Promise.all([
    sanityClient
      .fetch<Array<{ slug: string; _updatedAt?: string; publishDate?: string }>>(SITEMAP_BLOG_POSTS_QUERY)
      .catch(() => []),
    sanityClient.fetch<Array<{ slug: string; _updatedAt?: string }>>(SITEMAP_SERVICE_PAGES_QUERY).catch(() => []),
    sanityClient.fetch<Array<{ _id: string; _updatedAt?: string }>>(SITEMAP_SINGLETON_PAGES_QUERY).catch(() => []),
  ]);

  const entries: SitemapContentEntry[] = [];

  for (const s of singletons ?? []) {
    const path = SINGLETON_PAGE_PATHS[s?._id];
    if (!path) continue;
    entries.push({ path, lastmod: s._updatedAt ? s._updatedAt.slice(0, 10) : undefined });
  }

  for (const s of services ?? []) {
    if (!s?.slug) continue;
    const cleanSlug = s.slug.replace(/^\/+/, '');
    const lastmod = s._updatedAt ? s._updatedAt.slice(0, 10) : undefined;
    entries.push({
      path: `/${cleanSlug}`,
      lastmod,
    });
  }

  for (const b of blogs ?? []) {
    if (!b?.slug) continue;
    const cleanSlug = b.slug.replace(/^\/+/, '');
    const dateStr = b._updatedAt || b.publishDate;
    const lastmod = dateStr ? dateStr.slice(0, 10) : undefined;
    entries.push({
      path: `/blog/${cleanSlug}`,
      lastmod,
    });
  }

  return entries;
}
