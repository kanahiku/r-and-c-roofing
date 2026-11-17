import { business } from './business';
import { pages } from './pages';
import type { BusinessSchema, JsonLdNode, PageSchema } from './types';
import { absoluteUrl, businessId, normalizePath, siteOrigin } from './urls';

/** Optional extras from Sanity Site Settings. */
type Extras = { logo?: string; geo?: unknown; hasMap?: string };

function buildWebsiteJson(entity: BusinessSchema): JsonLdNode {
  const origin = siteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: `${origin}/`,
    name: entity.name,
    publisher: { '@id': businessId(entity.idFragment) },
  };
}

function buildBusinessJson(entity: BusinessSchema & Extras): JsonLdNode {
  const origin = siteOrigin();
  const out: JsonLdNode = {
    '@context': 'https://schema.org',
    '@type': entity.businessType,
    '@id': businessId(entity.idFragment),
    name: entity.name,
    url: `${origin}/`,
    telephone: entity.telephone,
    email: entity.email,
    priceRange: entity.priceRange,
    address: { '@type': 'PostalAddress', ...entity.address },
    description: entity.description,
  };

  if (entity.openingHoursSpecification?.length) {
    out.openingHoursSpecification = entity.openingHoursSpecification;
  }
  if (entity.hasCredential?.length) out.hasCredential = entity.hasCredential;
  if (entity.memberOf) out.memberOf = entity.memberOf;
  if (entity.award?.length) out.award = entity.award;
  if (entity.sameAs?.length) out.sameAs = entity.sameAs;
  if (entity.areaServed) out.areaServed = entity.areaServed;
  if (entity.logo) {
    out.logo = entity.logo;
    out.image = entity.logo;
  }
  if (entity.geo) out.geo = entity.geo;
  if (entity.hasMap) out.hasMap = entity.hasMap;

  return out;
}

function buildPageNodes(page: PageSchema, entity: BusinessSchema): JsonLdNode[] {
  const nodes: JsonLdNode[] = [];

  if (page.schemaType !== 'FAQOnly') {
    const main: JsonLdNode = {
      '@context': 'https://schema.org',
      '@type': page.schemaType,
      name: page.name,
      url: absoluteUrl(page.path),
      description: page.description,
    };

    if (page.schemaType === 'Service') {
      main.serviceType = page.serviceType;
      main.provider = { '@id': businessId(entity.idFragment) };
      main.areaServed = entity.areaServed || { '@type': 'AdministrativeArea', name: 'Oahu, Hawaii' };
    }

    nodes.push(main);
  }

  if (page.faq?.length) {
    nodes.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }

  return nodes;
}

function buildBreadcrumbJson(page: PageSchema): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: page.breadcrumb.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export interface FallbackMeta {
  title?: string;
  description?: string;
  article?: { publishDate?: string; modifiedDate?: string; author?: string; image?: string };
}

const titleCase = (slug: string) => slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

/** WebPage / BlogPosting + breadcrumbs for routes that are not listed in pages.ts. */
function buildFallbackNodes(path: string, meta: FallbackMeta): JsonLdNode[] {
  const url = absoluteUrl(path);
  const name = meta.title || titleCase(path.split('/').pop() || '');
  const isPost = Boolean(meta.article) && path.startsWith('/blog/');
  const nodes: JsonLdNode[] = [];

  if (isPost) {
    const a = meta.article!;
    nodes.push({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: name,
      description: meta.description,
      url,
      mainEntityOfPage: url,
      ...(a.publishDate ? { datePublished: a.publishDate } : {}),
      dateModified: a.modifiedDate || a.publishDate,
      ...(a.image ? { image: a.image } : {}),
      author: { '@type': a.author ? 'Person' : 'Organization', name: a.author || business.name },
      publisher: { '@id': businessId(business.idFragment) },
    });
  } else {
    nodes.push({
      '@context': 'https://schema.org',
      '@type': path === '/blog' ? 'Blog' : 'WebPage',
      name,
      url,
      ...(meta.description ? { description: meta.description } : {}),
      isPartOf: { '@id': `${siteOrigin()}/#website` },
    });
  }

  const segments = path.split('/').filter(Boolean);
  const crumbs = [{ name: 'Home', path: '/' }].concat(
    segments.map((seg, i) => ({
      name: i === segments.length - 1 ? name : titleCase(seg),
      path: `/${segments.slice(0, i + 1).join('/')}`,
    }))
  );
  nodes.push(buildBreadcrumbJson({ breadcrumb: crumbs } as PageSchema));
  return nodes;
}

const pagesByPath = new Map(pages.map((page) => [normalizePath(page.path), page]));

/**
 * JSON-LD blocks for the current request path.
 * Homepage always includes WebSite + business type; other pages emit
 * their Service/WebPage/etc. node, FAQ when present, and breadcrumbs.
 */
export function getJsonLdBlocks(
  pathname: string,
  meta: FallbackMeta = {},
  overrides: Partial<BusinessSchema> & Extras = {}
): JsonLdNode[] {
  const entity = { ...business, ...overrides };
  if (!siteOrigin()) return [];

  const path = normalizePath(pathname);
  const blocks: JsonLdNode[] = [];
  const page = pagesByPath.get(path);

  if (path === '/') {
    blocks.push(buildWebsiteJson(entity));
    blocks.push(buildBusinessJson(entity));
  }

  if (!page) return path === '/' ? blocks : [...blocks, ...buildFallbackNodes(path, meta)];

  blocks.push(...buildPageNodes(page, entity));

  if (page.breadcrumb.length > 1) {
    blocks.push(buildBreadcrumbJson(page));
  }

  return blocks;
}
