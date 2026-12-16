import { resolveContentImage, type SanityImageFields } from '../../sanity/image';
import type { ContentImage, SplitContentSection } from '../types';

export const IMAGE_PROJECTION = /* groq */ `
  "src": coalesce(image.asset->url, imageUrl, ""),
  "alt": coalesce(image.alt, imageAlt, ""),
  "crop": image.crop,
  "hotspot": image.hotspot,
  "asset": image.asset
`;

export const IMAGE_MOBILE_PROJECTION = /* groq */ `
  "src": coalesce(imageMobile.asset->url, imageMobileUrl, ""),
  "alt": coalesce(imageMobile.alt, imageMobileAlt, ""),
  "crop": imageMobile.crop,
  "hotspot": imageMobile.hotspot,
  "asset": imageMobile.asset
`;

export type FetchedImage = ContentImage & SanityImageFields;

export function normalizeHeroImage<
  T extends { image?: FetchedImage | ContentImage; imageMobile?: FetchedImage | ContentImage },
>(hero: T): T {
  return {
    ...hero,
    image: resolveContentImage(hero.image as FetchedImage | undefined),
    imageMobile: resolveContentImage(hero.imageMobile as FetchedImage | undefined),
  };
}

export function normalizeSplit(
  section: SplitContentSection & { image?: FetchedImage | ContentImage }
): SplitContentSection {
  return { ...section, image: resolveContentImage(section.image as FetchedImage | undefined) };
}

export function resolveSectionImage<T extends { image?: FetchedImage | ContentImage }>(section: T): T {
  return { ...section, image: resolveContentImage(section.image as FetchedImage | undefined) };
}

export const HERO_PROJECTION = /* groq */ `
  title,
  visualSubheading,
  subtitle,
  ctaText,
  ctaHref,
  phoneCtaText,
  phoneCtaHref,
  imagePlaceholder,
  "image": {
    ${IMAGE_PROJECTION}
  },
  "imageMobile": {
    ${IMAGE_MOBILE_PROJECTION}
  }
`;

export const SPLIT_PROJECTION = /* groq */ `
  heading,
  paragraphs,
  ctaText,
  ctaHref,
  linkText,
  linkHref,
  imagePlaceholder,
  "image": {
    ${IMAGE_PROJECTION}
  }
`;

export const CTA_BANNER_PROJECTION = /* groq */ `
  title,
  subtitle,
  ctaText,
  ctaHref,
  showAfterHoursNote,
  extraLines,
  license
`;
