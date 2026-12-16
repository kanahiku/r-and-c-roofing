import type { ContentImage, InfoCardItem, SeoMeta } from './base';
import type { CtaBannerContent, LinkedCardsSection, PageHero, SplitContentSection } from './sections';

export interface FormHelpOption {
  label: string;
  value: string;
}

export interface ContactLinkItem {
  text: string;
  href: string;
}

export interface ContactPageContent {
  meta: SeoMeta;
  hero: PageHero;
  form: {
    heading: string;
    intro?: string;
    topicLabel?: string;
    topicPlaceholder?: string;
    helpOptions: FormHelpOption[];
    messageLabel?: string;
    submitLabel?: string;
    mapHeading?: string;
    addressLine1?: string;
    addressLine2?: string;
    mapsQuery?: string;
    directionsLabel?: string;
  };
  touchpoints: {
    heading: string;
    items: InfoCardItem[];
    links?: ContactLinkItem[];
  };
  unsureSection: SplitContentSection;
  reasons: LinkedCardsSection;
  ctaBanner: CtaBannerContent;
}

export interface ReviewPlatformItem {
  title: string;
  ratingNote: string;
  href: string;
  linkText: string;
  icon?: string;
}

export interface ReviewsPageContent {
  meta: SeoMeta;
  hero: PageHero;
  liveReviews: {
    heading: string;
    intro?: string;
  };
  platforms: {
    heading: string;
    intro?: string;
    items: ReviewPlatformItem[];
  };
  gallerySection: SplitContentSection & {
    previewImages?: ContentImage[];
  };
  ctaBanner: CtaBannerContent;
}

export interface ServiceAreasPageContent {
  meta: SeoMeta;
  hero: PageHero;
  location: {
    heading: string;
    intro?: string;
    businessName?: string;
    addressLine1?: string;
    addressLine2?: string;
    phoneText?: string;
    phoneHref?: string;
    email?: string;
    hours?: string[];
    mapEmbedUrl?: string;
    mapsQuery?: string;
    directionsLabel?: string;
  };
  areas: {
    heading: string;
    introParagraphs?: string[];
    regionLabel?: string;
    communitiesLabel?: string;
    regions: Array<{ region: string; communities: string }>;
    closingParagraphs?: string[];
  };
  services: {
    heading: string;
    intro?: string;
    items: Array<{ title: string; description: string; href: string; linkText?: string }>;
    footnoteBefore?: string;
    footnoteLinkText?: string;
    footnoteLinkHref?: string;
    footnoteAfter?: string;
  };
  ctaBanner: CtaBannerContent;
}
