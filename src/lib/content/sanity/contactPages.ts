import { sanityClient } from '../../sanity/client';
import { resolveContentImage } from '../../sanity/image';
import type {
  ContactPageContent,
  ContentImage,
  FormHelpOption,
  ReviewsPageContent,
  ServiceAreasPageContent,
} from '../types';
import { fillImageAlts } from '../imageAlt';
import { SEO_PROJECTION } from '../seo';
import {
  CTA_BANNER_PROJECTION,
  type FetchedImage,
  HERO_PROJECTION,
  IMAGE_PROJECTION,
  SPLIT_PROJECTION,
  normalizeHeroImage,
  normalizeSplit,
} from './shared';

export const CONTACT_PAGE_QUERY = /* groq */ `
  *[_type == "contactPage" && _id == "singleton-contact"][0] {
    ${SEO_PROJECTION},
    hero { ${HERO_PROJECTION} },
    form {
      heading,
      intro,
      topicLabel,
      topicPlaceholder,
      "helpOptions": helpOptions[] { label, value },
      messageLabel,
      submitLabel,
      mapHeading,
      addressLine1,
      addressLine2,
      mapsQuery,
      directionsLabel
    },
    touchpoints {
      heading,
      "items": items[] { title, description, icon },
      "links": links[] { text, href }
    },
    unsureSection { ${SPLIT_PROJECTION} },
    reasons {
      heading,
      intro,
      display,
      "items": items[] { title, description, linkText, href }
    },
    ctaBanner { ${CTA_BANNER_PROJECTION} }
  }
`;

export async function getSanityContactPage(): Promise<ContactPageContent> {
  const page = await sanityClient.fetch<ContactPageContent | null>(CONTACT_PAGE_QUERY);
  if (!page) {
    throw new Error('Sanity contactPage document is missing (singleton-contact).');
  }
  return fillImageAlts({
    ...page,
    hero: normalizeHeroImage(page.hero),
    unsureSection: normalizeSplit({ ...page.unsureSection, _type: 'splitContentSection' }),
    reasons: { ...page.reasons, _type: 'linkedCardsSection' },
  });
}

export const CONTACT_HELP_OPTIONS_QUERY = /* groq */ `
  *[_type == "contactPage" && _id == "singleton-contact"][0].form.helpOptions[] { label, value }
`;

export async function getSanityContactHelpOptions(): Promise<FormHelpOption[]> {
  const options = await sanityClient.fetch<FormHelpOption[] | null>(CONTACT_HELP_OPTIONS_QUERY);
  return (options ?? []).filter((option) => option?.label && option?.value);
}

export const REVIEWS_PAGE_QUERY = /* groq */ `
  *[_type == "reviewsPage" && _id == "singleton-reviews"][0] {
    ${SEO_PROJECTION},
    hero { ${HERO_PROJECTION} },
    liveReviews { heading, intro },
    platforms {
      heading,
      intro,
      "items": items[] { title, ratingNote, href, linkText, icon }
    },
    gallerySection {
      heading,
      paragraphs,
      ctaText,
      ctaHref,
      "previewImages": previewImages[] {
        ${IMAGE_PROJECTION}
      }
    },
    ctaBanner { ${CTA_BANNER_PROJECTION} }
  }
`;

export async function getSanityReviewsPage(): Promise<ReviewsPageContent> {
  const page = await sanityClient.fetch<ReviewsPageContent | null>(REVIEWS_PAGE_QUERY);
  if (!page) {
    throw new Error('Sanity reviewsPage document is missing (singleton-reviews).');
  }
  return fillImageAlts({
    ...page,
    hero: normalizeHeroImage(page.hero),
    gallerySection: {
      ...page.gallerySection,
      _type: 'splitContentSection',
      previewImages: (page.gallerySection.previewImages ?? [])
        .map((image) => resolveContentImage(image as FetchedImage))
        .filter((image): image is ContentImage => Boolean(image?.src)),
    },
  });
}

export const SERVICE_AREAS_PAGE_QUERY = /* groq */ `
  *[_type == "serviceAreasPage" && _id == "singleton-service-areas"][0] {
    ${SEO_PROJECTION},
    hero { ${HERO_PROJECTION} },
    location {
      heading, intro, businessName, addressLine1, addressLine2,
      phoneText, phoneHref, email, hours, mapEmbedUrl, mapsQuery, directionsLabel
    },
    areas {
      heading, introParagraphs, regionLabel, communitiesLabel,
      "regions": regions[] { region, communities },
      closingParagraphs
    },
    services {
      heading, intro,
      "items": items[] { title, description, href, linkText },
      footnoteBefore, footnoteLinkText, footnoteLinkHref, footnoteAfter
    },
    ctaBanner { ${CTA_BANNER_PROJECTION} }
  }
`;

export async function getSanityServiceAreasPage(): Promise<ServiceAreasPageContent> {
  const page = await sanityClient.fetch<ServiceAreasPageContent | null>(SERVICE_AREAS_PAGE_QUERY);
  if (!page) {
    throw new Error('Sanity serviceAreasPage document is missing (singleton-service-areas).');
  }
  return fillImageAlts({ ...page, hero: normalizeHeroImage(page.hero) });
}
