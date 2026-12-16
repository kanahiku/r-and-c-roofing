import type { ContentImage, FAQItem, InfoCardItem, SeoMeta, ServiceItem, StatItem, TimelineStep } from './base';

// ─── Full homepage content ─────────────────────────────────────────────────────

export interface HomePageContent {
  meta: SeoMeta;

  hero: {
    titleLine1: string;
    titleLine2: string;
    subtitleParagraph1: string;
    ctaText: string;
    ctaHref: string;
    phoneCtaText?: string;
    phoneCtaHref?: string;
    heroImage: ContentImage;
    heroImageMobile?: ContentImage;
  };

  statsBar: StatItem[];

  whyInspect: {
    heading: string;
    paragraph1: string;
    paragraph2: string;
    ctaText: string;
    ctaHref: string;
    image: ContentImage;
  };

  servicesSection: {
    title: string;
    subtitle: string;
    services: ServiceItem[];
  };

  oahuConditions: {
    title: string;
    paragraph1: string;
    cards: InfoCardItem[];
    ctaText: string;
    ctaHref: string;
  };

  roofDamageProcess: {
    heading: string;
    disclaimer: string;
    steps: TimelineStep[];
  };

  faqs: {
    title: string;
    items: FAQItem[];
  };

  ctaBanner: {
    title: string;
    subtitle: string;
    ctaText?: string;
    ctaHref?: string;
    showAfterHoursNote: boolean;
  };
}
