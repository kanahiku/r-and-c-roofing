import type { NavigationContent } from './types';
import { getSanityNavigationContent } from './sanity';

const NAV_CACHE_TTL_MS = 60_000;

let cachedNav: NavigationContent | undefined;
let cachedNavAt = 0;
let navInFlight: Promise<NavigationContent> | undefined;

export async function getNavigationContent(): Promise<NavigationContent> {
  if (cachedNav && Date.now() - cachedNavAt < NAV_CACHE_TTL_MS) {
    return cachedNav;
  }
  if (navInFlight) return navInFlight;

  navInFlight = getSanityNavigationContent()
    .then((nav) => {
      if (!nav?.header || !nav?.footer) {
        throw new Error('Sanity navigation or footer document is missing.');
      }
      const normalized = stripHiddenNavLinks(
        normalizeNavHrefs(
          ensureServiceAreasLinks(ensureEndOfLifeInspectionLink(ensureLegalFooterLinks(ensureBlogNav(nav))))
        )
      );
      cachedNav = normalized;
      cachedNavAt = Date.now();
      return normalized;
    })
    .finally(() => {
      navInFlight = undefined;
    });

  return navInFlight;
}

const LEGAL_FOOTER_LINKS = [
  { text: 'Privacy Policy', href: '/privacy-policy' },
  { text: 'Terms of Service', href: '/terms-of-service' },
  { text: 'Accessibility', href: '/accessibility' },
];

const HIDDEN_NAV_HREFS = new Set(['/about/gallery', '/gallery']);

const LEGACY_NAV_HREFS = new Map([['/about/reviews', '/reviews']]);

const END_OF_LIFE_INSPECTION_LINK = {
  text: 'My Roof Is at End of Life',
  href: '/roof-problems/my-roof-is-at-end-of-life',
};

function navHrefKey(href?: string) {
  if (!href) return '';
  const path = href.trim();
  if (!path) return '';
  return path.replace(/\/+$/, '') || '/';
}

export function isHiddenNavHref(href?: string) {
  return HIDDEN_NAV_HREFS.has(navHrefKey(href));
}

function normalizeNavHref(href?: string) {
  if (!href) return href;
  const key = navHrefKey(href);
  return LEGACY_NAV_HREFS.get(key) ?? href;
}

function normalizeNavHrefs(nav: NavigationContent): NavigationContent {
  const normalizeItems = <T extends { href?: string }>(items?: T[]) =>
    (items ?? []).map((item) => ({ ...item, href: normalizeNavHref(item.href) }));

  return {
    ...nav,
    header: {
      ...nav.header,
      links: normalizeItems(nav.header.links).map((link) => ({
        ...link,
        links: link.links ? normalizeItems(link.links) : undefined,
        columns: link.columns?.map((column) => ({
          ...column,
          links: normalizeItems(column.links),
        })),
      })),
      actions: normalizeItems(nav.header.actions),
    },
    footer: {
      ...nav.footer,
      links: nav.footer.links.map((column) => ({
        ...column,
        links: normalizeItems(column.links),
      })),
      secondaryLinks: normalizeItems(nav.footer.secondaryLinks),
    },
  };
}

function stripHiddenNavLinks(nav: NavigationContent): NavigationContent {
  const stripItems = <T extends { href?: string }>(items?: T[]) =>
    (items ?? []).filter((item) => !isHiddenNavHref(item.href));

  return {
    ...nav,
    header: {
      ...nav.header,
      links: stripItems(nav.header.links).map((link) => ({
        ...link,
        links: link.links ? stripItems(link.links) : undefined,
        columns: link.columns?.map((column) => ({
          ...column,
          links: stripItems(column.links),
        })),
      })),
    },
    footer: {
      ...nav.footer,
      links: nav.footer.links.map((column) => ({
        ...column,
        links: stripItems(column.links),
      })),
      secondaryLinks: stripItems(nav.footer.secondaryLinks),
    },
  };
}

function ensureEndOfLifeInspectionLink(nav: NavigationContent): NavigationContent {
  return {
    ...nav,
    header: {
      ...nav.header,
      links: nav.header.links.map((link) => {
        if (link.text !== 'Inspections' || !link.links) return link;
        if (link.links.some((item) => navHrefKey(item.href) === END_OF_LIFE_INSPECTION_LINK.href)) return link;
        return { ...link, links: [...link.links, END_OF_LIFE_INSPECTION_LINK] };
      }),
    },
  };
}

const SERVICE_AREAS_LINK = { text: 'Service Areas', href: '/service-areas' };

function ensureServiceAreasLinks(nav: NavigationContent): NavigationContent {
  const insertBeforeReviews = <T extends { text: string; href?: string }>(items: T[]): T[] => {
    if (items.some((item) => navHrefKey(item.href) === SERVICE_AREAS_LINK.href)) return items;
    const next = [...items];
    const reviewsIndex = next.findIndex((item) => navHrefKey(item.href) === '/reviews');
    const link = SERVICE_AREAS_LINK as unknown as T;
    if (reviewsIndex >= 0) next.splice(reviewsIndex, 0, link);
    else next.push(link);
    return next;
  };

  return {
    ...nav,
    header: {
      ...nav.header,
      links: nav.header.links.map((link) =>
        link.text === 'About' && link.links ? { ...link, links: insertBeforeReviews(link.links) } : link
      ),
    },
    footer: {
      ...nav.footer,
      links: nav.footer.links.map((column) =>
        column.title === 'Company' ? { ...column, links: insertBeforeReviews(column.links) } : column
      ),
    },
  };
}

function ensureLegalFooterLinks(nav: NavigationContent): NavigationContent {
  const existing = nav.footer.secondaryLinks ?? [];
  const byHref = new Map(existing.map((link) => [link.href, link]));
  const merged = LEGAL_FOOTER_LINKS.map((link) => byHref.get(link.href) ?? link);

  for (const link of existing) {
    if (!merged.some((item) => item.href === link.href)) merged.push(link);
  }

  return {
    ...nav,
    footer: { ...nav.footer, secondaryLinks: merged },
  };
}

function ensureBlogNav(nav: NavigationContent): NavigationContent {
  const blogLink = { text: 'Blog', href: '/blog' };

  const headerLinks = (() => {
    const withoutAboutBlog = nav.header.links.map((link) => {
      if (link.text !== 'About' || !link.links) return link;
      return { ...link, links: link.links.filter((item) => item.href !== '/blog') };
    });

    if (withoutAboutBlog.some((link) => link.href === '/blog' || link.text === 'Blog')) {
      return withoutAboutBlog;
    }

    const contactIndex = withoutAboutBlog.findIndex((item) => item.href === '/contact' || item.text === 'Contact');
    if (contactIndex >= 0) {
      return [...withoutAboutBlog.slice(0, contactIndex), blogLink, ...withoutAboutBlog.slice(contactIndex)];
    }
    return [...withoutAboutBlog, blogLink];
  })();

  const footerLinks = nav.footer.links.map((column) => {
    if (column.title !== 'Company') return column;
    if (column.links.some((item) => item.href === '/blog')) return column;
    const next = [...column.links];
    const contactIndex = next.findIndex((item) => item.href === '/contact');
    if (contactIndex >= 0) next.splice(contactIndex, 0, blogLink);
    else next.push(blogLink);
    return { ...column, links: next };
  });

  return {
    ...nav,
    header: { ...nav.header, links: headerLinks },
    footer: { ...nav.footer, links: footerLinks },
  };
}
