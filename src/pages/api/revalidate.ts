export const prerender = false;

import type { APIRoute } from 'astro';
import { timingSafeEqual } from 'node:crypto';
import { getPublicContentPaths } from '~/lib/content';

/**
 * Sanity webhook (Manage → API → Webhooks):
 * URL: https://YOUR_DOMAIN/api/revalidate
 * Method: POST
 * Header: Authorization: Bearer <SANITY_REVALIDATE_SECRET>
 * Trigger: Create / Update / Delete
 * Filter: !(_id in path("drafts.**"))
 * Projection: {_id,_type,"slug": slug.current,relatedPages}
 *
 * On publish, this refreshes only the affected cached HTML (ISR) paths so new
 * blogs and CMS pages go live without a Vercel rebuild or revalidating every route.
 */

interface RevalidatePayload {
  _id?: string;
  _type?: string;
  slug?: string | { current?: string };
  previousSlug?: string | { current?: string };
  relatedPages?: string[];
}

const SINGLETON_PATHS: Record<string, string> = {
  homePage: '/',
  'singleton-home': '/',
  contactPage: '/contact',
  'singleton-contact': '/contact',
  reviewsPage: '/reviews',
  'singleton-reviews': '/reviews',
  serviceAreasPage: '/service-areas',
  'singleton-service-areas': '/service-areas',
};

const GLOBAL_TYPES = new Set(['siteNavigation', 'siteFooter', 'siteSettings', 'roofingMaterials']);

function extractSlug(value: RevalidatePayload['slug']): string {
  const raw = typeof value === 'string' ? value : value?.current;
  return (raw ?? '').trim().replace(/^\/+|\/+$/g, '');
}

async function resolveAffectedPaths(payload: RevalidatePayload | null): Promise<string[]> {
  if (!payload?._type && !payload?._id) {
    return [...new Set([...(await getPublicContentPaths()), '/sitemap.xml'])];
  }

  const docType = payload._type ?? '';
  const docId = payload._id ?? '';

  // Contact form leads never appear on the site, so saving one must not refresh every page.
  if (docType === 'lead') return [];

  if (GLOBAL_TYPES.has(docType)) {
    return [...new Set([...(await getPublicContentPaths()), '/sitemap.xml'])];
  }

  const singletonPath = SINGLETON_PATHS[docType] ?? SINGLETON_PATHS[docId];
  if (singletonPath) {
    return [singletonPath, '/sitemap.xml'];
  }

  const slug = extractSlug(payload.slug);
  const previousSlug = extractSlug(payload.previousSlug);

  if (docType === 'blogPost') {
    const paths = ['/blog', '/sitemap.xml'];
    if (slug) paths.push(`/blog/${slug}`);
    if (previousSlug && previousSlug !== slug) paths.push(`/blog/${previousSlug}`);
    for (const related of payload.relatedPages ?? []) {
      const clean = related.trim().replace(/^\/+|\/+$/g, '');
      if (clean) paths.push(`/${clean}`);
    }
    return [...new Set(paths)];
  }

  if (docType === 'servicePage') {
    const paths = ['/sitemap.xml'];
    if (slug) paths.push(`/${slug}`);
    if (previousSlug && previousSlug !== slug) paths.push(`/${previousSlug}`);
    return [...new Set(paths)];
  }

  return [...new Set([...(await getPublicContentPaths()), '/sitemap.xml'])];
}

function secretsEqual(provided: string, expected: string) {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || a.length === 0) return false;
  return timingSafeEqual(a, b);
}

function bearerToken(request: Request) {
  const header = request.headers.get('authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (match?.[1]) return match[1].trim();
  return (
    request.headers.get('x-revalidate-secret')?.trim() || new URL(request.url).searchParams.get('secret')?.trim() || ''
  );
}

function asPath(path: string) {
  const trimmed = path.trim();
  if (!trimmed) return '/';
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

async function revalidatePath(origin: string, path: string, bypassToken: string) {
  const url = new URL(asPath(path), origin).toString();
  const response = await fetch(url, {
    method: 'HEAD',
    headers: { 'x-prerender-revalidate': bypassToken },
    redirect: 'manual',
  });
  return {
    path: asPath(path),
    status: response.status,
    cache: response.headers.get('x-vercel-cache'),
  };
}

export const POST: APIRoute = async ({ request }) => {
  const secret = import.meta.env.SANITY_REVALIDATE_SECRET || '';
  const bypassToken = import.meta.env.ISR_BYPASS_TOKEN || '';

  if (!secret || !secretsEqual(bearerToken(request), secret)) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!bypassToken) {
    return new Response(JSON.stringify({ error: 'ISR_BYPASS_TOKEN is not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let payload: RevalidatePayload | null = null;
  try {
    const text = await request.text();
    if (text.trim()) {
      payload = JSON.parse(text) as RevalidatePayload;
    }
  } catch {
    payload = null;
  }

  const origin = new URL(request.url).origin;
  const paths = await resolveAffectedPaths(payload);

  const results = await Promise.all(
    paths.map(async (path) => {
      try {
        return await revalidatePath(origin, path, bypassToken);
      } catch (error) {
        return {
          path,
          status: 0,
          error: error instanceof Error ? error.message : 'revalidate failed',
        };
      }
    })
  );

  return new Response(
    JSON.stringify({
      revalidated: results.length,
      results,
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }
  );
};
