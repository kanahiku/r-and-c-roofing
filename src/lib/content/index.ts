import type { BlogPost, NavigationContent } from './types';
import type {
  ContactPageContent,
  HomePageContent,
  ReviewsPageContent,
  ServiceAreasPageContent,
  ServicePageContent,
} from './types';
import {
  getSanityBlogPostSlugs,
  getSanityContactHelpOptions,
  getSanityContactPage,
  getSanityHomeContent,
  getSanityReviewsPage,
  getSanityServiceAreasPage,
  getSanityServicePage,
  getSanityServicePageSlugs,
} from './sanity';
import { blogPosts as localBlogPosts } from '../../data/pages/blogPosts';
import { contactHelpOptions as localContactHelpOptions } from '../../data/pages/contact';

export * from './navContent';
export * from './sitemapContent';
export * from './blogContent';

export async function getHomeContent(): Promise<HomePageContent> {
  const page = await getSanityHomeContent();
  if (!page) {
    throw new Error('Sanity homePage document is missing (singleton-home).');
  }
  return page;
}

export async function getContactPage(): Promise<ContactPageContent> {
  return getSanityContactPage();
}

export async function getReviewsPage(): Promise<ReviewsPageContent> {
  return getSanityReviewsPage();
}

export async function getServiceAreasPage(): Promise<ServiceAreasPageContent> {
  return getSanityServiceAreasPage();
}

export async function getContactHelpOptions() {
  try {
    const options = await getSanityContactHelpOptions();
    if (options.length) return options;
  } catch (error) {
    console.warn('Sanity contact help options unavailable; using local fallback.', error);
  }
  return localContactHelpOptions;
}

export async function findServicePage(slug: string): Promise<ServicePageContent | null> {
  return getSanityServicePage(slug);
}

export async function getServicePage(slug: string): Promise<ServicePageContent> {
  const page = await findServicePage(slug);
  if (!page) {
    throw new Error(`Sanity servicePage document is missing for slug "${slug}".`);
  }
  return page;
}

export async function getServicePageSlugs(): Promise<string[]> {
  try {
    return await getSanityServicePageSlugs();
  } catch (error) {
    console.warn('Sanity service page slugs unavailable.', error);
    return [];
  }
}

export async function getBlogPostSlugs(): Promise<string[]> {
  const [sanitySlugs, localSlugs] = await Promise.all([
    getSanityBlogPostSlugs().catch(() => [] as string[]),
    Promise.resolve(localBlogPosts.map((post) => post.slug)),
  ]);
  return [...new Set([...localSlugs, ...sanitySlugs])];
}

export type {
  BlogPost,
  ContactPageContent,
  HomePageContent,
  NavigationContent,
  ReviewsPageContent,
  ServiceAreasPageContent,
  ServicePageContent,
};
