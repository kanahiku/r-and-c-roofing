import type { BlogPost } from './types';
import { getSanityBlogPost, getSanityBlogPosts } from './sanity';
import { blogPosts as localBlogPosts } from '../../data/pages/blogPosts';

export function getBlogPermalink(slug: string): string {
  return `/blog/${slug}`;
}

function overlayCmsFields(local: BlogPost, sanity: BlogPost): BlogPost {
  return {
    ...local,
    title: sanity.title || local.title,
    excerpt: sanity.excerpt || local.excerpt,
    meta: sanity.meta?.title ? sanity.meta : local.meta,
    publishDate: sanity.publishDate || local.publishDate,
    author: sanity.author || local.author,
    image: sanity.image?.src ? sanity.image : local.image,
    relatedPages: sanity.relatedPages.length ? sanity.relatedPages : local.relatedPages,
    contentBlocks: sanity.contentBlocks?.length ? sanity.contentBlocks : local.contentBlocks,
  };
}

function mergeBlogPosts(sanityPosts: BlogPost[], localPosts: BlogPost[]): BlogPost[] {
  const localBySlug = new Map(localPosts.map((post) => [post.slug, post]));
  const sanityBySlug = new Map(sanityPosts.map((post) => [post.slug, post]));
  const slugs = new Set([...localBySlug.keys(), ...sanityBySlug.keys()]);

  return [...slugs]
    .map((slug) => {
      const sanity = sanityBySlug.get(slug);
      const local = localBySlug.get(slug);
      if (sanity && local) return overlayCmsFields(local, sanity);
      return (sanity ?? local)!;
    })
    .sort((a, b) => b.publishDate.localeCompare(a.publishDate));
}

const BLOG_LIST_CACHE_TTL_MS = 60_000;

let cachedBlogPosts: BlogPost[] | undefined;
let cachedBlogPostsAt = 0;
let blogPostsInFlight: Promise<BlogPost[]> | undefined;

export async function getBlogPosts(): Promise<BlogPost[]> {
  if (cachedBlogPosts && Date.now() - cachedBlogPostsAt < BLOG_LIST_CACHE_TTL_MS) {
    return cachedBlogPosts;
  }
  if (blogPostsInFlight) return blogPostsInFlight;

  blogPostsInFlight = (async () => {
    try {
      const posts = await getSanityBlogPosts();
      if (posts.length) {
        const merged = mergeBlogPosts(posts, localBlogPosts);
        cachedBlogPosts = merged;
        cachedBlogPostsAt = Date.now();
        return merged;
      }
    } catch (error) {
      console.warn('Sanity blog posts unavailable; using local articles.', error);
    }
    return [...localBlogPosts].sort((a, b) => b.publishDate.localeCompare(a.publishDate));
  })().finally(() => {
    blogPostsInFlight = undefined;
  });

  return blogPostsInFlight;
}

export async function getBlogPost(slug: string): Promise<BlogPost | undefined> {
  const local = localBlogPosts.find((post) => post.slug === slug);
  let sanity: BlogPost | undefined;
  try {
    sanity = (await getSanityBlogPost(slug)) ?? undefined;
  } catch (error) {
    console.warn(`Sanity blog post "${slug}" unavailable; checking local articles.`, error);
  }

  if (sanity && local) return overlayCmsFields(local, sanity);
  return sanity ?? local;
}

export async function getBlogPostsRelatedTo(pageSlug: string): Promise<BlogPost[]> {
  const key = pageSlug.replace(/^\/+/, '');
  const posts = await getBlogPosts();
  return posts.filter((post) => post.relatedPages.includes(key)).slice(0, 3);
}

export async function getRelatedBlogPosts(post: BlogPost, max = 3): Promise<BlogPost[]> {
  const keys = new Set(post.relatedPages);
  if (!keys.size) return [];

  const posts = await getBlogPosts();
  return posts
    .filter((item) => item.slug !== post.slug)
    .map((item) => ({
      item,
      score: item.relatedPages.filter((key) => keys.has(key)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.item.publishDate.localeCompare(a.item.publishDate))
    .slice(0, max)
    .map(({ item }) => item);
}
