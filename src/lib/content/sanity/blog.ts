import { sanityClient } from '../../sanity/client';
import { resolveContentImage } from '../../sanity/image';
import type { BlogContentBlock, BlogPost, ContentImage, SeoMeta } from '../types';
import { SEO_FIELDS } from '../seo';
import { type FetchedImage } from './shared';
import { type SanityPortableBlock } from './portableSpans';
import { portableTextToContentBlocks } from './portableBlocks';

export type SanityBlogPost = Omit<BlogPost, 'image' | 'relatedPages' | 'body' | 'contentBlocks'> & {
  image?: ContentImage;
  relatedPages?: string[] | null;
  body?: SanityPortableBlock[] | null;
  metaTitle?: string;
  metaDescription?: string;
  seo?: SeoMeta;
};

export function normalizeBlogPost(post: SanityBlogPost): BlogPost {
  const contentBlocks = portableTextToContentBlocks(post.body);
  const body = contentBlocks
    .filter((block): block is Extract<BlogContentBlock, { _type: 'paragraph' }> => block._type === 'paragraph')
    .map((block) => block.text);
  const excerpt = post.excerpt || body[0] || '';
  const metaTitle = post.metaTitle || post.meta?.title || post.title;
  const metaDescription = post.metaDescription || post.meta?.description || excerpt;
  return {
    title: post.title,
    slug: post.slug,
    excerpt,
    publishDate: post.publishDate,
    author: post.author,
    image: resolveContentImage(post.image as FetchedImage | undefined),
    relatedPages: (post.relatedPages ?? []).map((key) => key.replace(/^\/+/, '')).filter(Boolean),
    meta: {
      ...post.seo,
      title: metaTitle,
      description: metaDescription,
    },
    heroParagraphs: body.slice(0, 2),
    sections:
      body.length > 2
        ? [
            {
              _type: 'editorialSection',
              heading: post.title,
              paragraphs: body.slice(2),
            },
          ]
        : [],
    ctaBanner: {
      title: 'Need This Looked at on Your Roof?',
      subtitle:
        'R&C Roofing Contractors can inspect the roof, document what is going on, and help you decide what work should come next.',
      ctaText: 'Schedule Consultation',
      ctaHref: '/contact',
    },
    body,
    contentBlocks,
  };
}

export const BLOG_POST_CARD_PROJECTION = /* groq */ `
  title,
  "slug": slug.current,
  "metaTitle": coalesce(metaTitle, meta.title, title, ""),
  "metaDescription": coalesce(metaDescription, meta.description, excerpt, ""),
  "seo": meta { ${SEO_FIELDS} },
  excerpt,
  publishDate,
  author,
  "image": {
    "src": coalesce(image.asset->url, imageUrl, ""),
    "alt": coalesce(image.alt, imageAlt, title),
    "crop": image.crop,
    "hotspot": image.hotspot,
    "asset": image.asset
  },
  relatedPages
`;

export const BLOG_POST_PROJECTION = /* groq */ `
  ${BLOG_POST_CARD_PROJECTION},
  body[] {
    ...,
    _type == "image" => {
      ...,
      "src": asset->url,
      "alt": coalesce(alt, ""),
      caption,
      crop,
      hotspot,
      asset
    },
    _type == "callout" => {
      _type,
      _key,
      "calloutType": type,
      text
    },
    _type == "table" => {
      _type,
      _key,
      caption,
      headerRow,
      "rows": rows[] { _key, cells }
    },
    _type in ["ctaButton", "button"] => {
      _type,
      _key,
      text,
      href,
      variant
    },
    _type == "faqItem" => {
      _type,
      _key,
      question,
      answer
    }
  }
`;

export const BLOG_POSTS_QUERY = /* groq */ `
  *[_type == "blogPost" && defined(slug.current)] | order(publishDate desc) {
    ${BLOG_POST_CARD_PROJECTION}
  }
`;

export const BLOG_POST_BY_SLUG_QUERY = /* groq */ `
  *[_type == "blogPost" && slug.current == $slug][0] {
    ${BLOG_POST_PROJECTION}
  }
`;

export const BLOG_POSTS_RELATED_TO_QUERY = /* groq */ `
  *[_type == "blogPost" && defined(slug.current) && $pageSlug in relatedPages] | order(publishDate desc) [0...3] {
    ${BLOG_POST_CARD_PROJECTION}
  }
`;

export async function getSanityBlogPosts(): Promise<BlogPost[]> {
  const posts = await sanityClient.fetch<SanityBlogPost[]>(BLOG_POSTS_QUERY);
  return (posts ?? []).filter((post) => post?.slug && post?.title).map(normalizeBlogPost);
}

export async function getSanityBlogPost(slug: string): Promise<BlogPost | null> {
  const post = await sanityClient.fetch<SanityBlogPost | null>(BLOG_POST_BY_SLUG_QUERY, { slug });
  if (!post?.slug || !post.title) return null;
  return normalizeBlogPost(post);
}

export async function getSanityBlogPostsRelatedTo(pageSlug: string): Promise<BlogPost[]> {
  const posts = await sanityClient.fetch<SanityBlogPost[]>(BLOG_POSTS_RELATED_TO_QUERY, { pageSlug });
  return (posts ?? []).filter((post) => post?.slug && post?.title).map(normalizeBlogPost);
}
