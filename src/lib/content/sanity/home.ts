import { sanityClient } from '../../sanity/client';
import { resolveContentImage, resolveContentImageOrEmpty } from '../../sanity/image';
import type { HomePageContent } from '../types';
import { SEO_PROJECTION } from '../seo';
import { type FetchedImage, IMAGE_PROJECTION } from './shared';

export const HOME_QUERY = /* groq */ `
  *[_type == "homePage" && _id == "singleton-home"][0] {
    ${SEO_PROJECTION},
    hero {
      titleLine1,
      titleLine2,
      subtitleParagraph1,
      ctaText,
      ctaHref,
      phoneCtaText,
      phoneCtaHref,
      "heroImage": {
        "src": coalesce(heroImage.asset->url, heroImageUrl, ""),
        "alt": coalesce(heroImage.alt, ""),
        "crop": heroImage.crop,
        "hotspot": heroImage.hotspot,
        "asset": heroImage.asset
      },
      "heroImageMobile": {
        "src": coalesce(heroImageMobile.asset->url, heroImageMobileUrl, ""),
        "alt": coalesce(heroImageMobile.alt, heroImage.alt, ""),
        "crop": heroImageMobile.crop,
        "hotspot": heroImageMobile.hotspot,
        "asset": heroImageMobile.asset
      }
    },
    "statsBar": statsBar[] { stat, label },
    whyInspect {
      heading,
      paragraph1,
      paragraph2,
      ctaText,
      ctaHref,
      "image": {
        ${IMAGE_PROJECTION}
      }
    },
    servicesSection {
      title,
      subtitle,
      "services": services[] { title, description, linkText, linkHref }
    },
    oahuConditions {
      title,
      paragraph1,
      "cards": cards[] { title, description, icon },
      ctaText,
      ctaHref
    },
    roofDamageProcess {
      heading,
      disclaimer,
      "steps": steps[] { title, description, icon }
    },
    faqs {
      title,
      "items": items[] { question, answer }
    },
    ctaBanner {
      title,
      subtitle,
      ctaText,
      ctaHref,
      showAfterHoursNote
    }
  }
`;

export async function getSanityHomeContent(): Promise<HomePageContent> {
  const page = await sanityClient.fetch<
    HomePageContent & {
      hero: HomePageContent['hero'] & { heroImage: FetchedImage; heroImageMobile?: FetchedImage };
      whyInspect: HomePageContent['whyInspect'] & { image: FetchedImage };
    }
  >(HOME_QUERY);
  return {
    ...page,
    hero: {
      ...page.hero,
      heroImage: resolveContentImageOrEmpty(page.hero?.heroImage),
      heroImageMobile: resolveContentImage(page.hero?.heroImageMobile),
    },
    whyInspect: {
      ...page.whyInspect,
      image: resolveContentImageOrEmpty(page.whyInspect?.image),
    },
  };
}
