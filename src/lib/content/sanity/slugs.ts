import { sanityClient } from '../../sanity/client';

export const SERVICE_PAGE_SLUGS_QUERY = /* groq */ `
  *[_type == "servicePage" && !(_id in path("drafts.**")) && defined(slug.current)].slug.current
`;

export const BLOG_POST_SLUGS_QUERY = /* groq */ `
  *[_type == "blogPost" && !(_id in path("drafts.**")) && defined(slug.current)].slug.current
`;

export async function getSanityServicePageSlugs(): Promise<string[]> {
  const slugs = await sanityClient.fetch<string[]>(SERVICE_PAGE_SLUGS_QUERY);
  return (slugs ?? []).filter((slug): slug is string => typeof slug === 'string' && slug.length > 0);
}

export async function getSanityBlogPostSlugs(): Promise<string[]> {
  const slugs = await sanityClient.fetch<string[]>(BLOG_POST_SLUGS_QUERY);
  return (slugs ?? []).filter((slug): slug is string => typeof slug === 'string' && slug.length > 0);
}
