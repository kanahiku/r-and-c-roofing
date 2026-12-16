// Singletons
import { siteNavigation } from './singletons/navigation';
import { siteFooter } from './singletons/footer';
import { homePage } from './singletons/homePage';
import { contactPage } from './singletons/contactPage';
import { reviewsPage } from './singletons/reviewsPage';
import { serviceAreasPage } from './singletons/serviceAreasPage';
import { roofingMaterials, roofingMaterialsSection } from './singletons/roofingMaterials';
import { siteSettings } from './singletons/siteSettings';
import { seo } from './objects/seo';
import { lead } from './documents/lead';
import { formConfig } from './documents/formConfig';
import { testimonial } from './documents/testimonial';
import { servicePage } from './documents/servicePage';
import { blogPost } from './documents/blogPost';

// Navigation objects
import { navLink, navSubLink } from './objects/navLink';
import { footerColumn, footerLink, socialLink } from './objects/footerColumn';

// Shared item objects
import { statItem, infoCardItem, serviceItem, timelineStep, faqItem } from './objects/homeObjects';

// Shared section objects (reused across page templates)
import {
  linkedCard,
  pageHero,
  ctaBanner,
  iconPointsSection,
  timelineSection,
  linkedCardsSection,
  infoCardsSection,
  editorialSection,
  comparisonRow,
  comparisonTableSection,
  bulletCardItem,
  bulletCardsSection,
  checklistItem,
  checklistSection,
  yelpReviewItem,
  yelpReviewsSection,
  liveReviewsSection,
  splitContentSection,
  quoteCardItem,
  quoteCardsSection,
  faqsSection,
  formHelpOption,
  contactLink,
  reviewPlatformItem,
  previewImageItem,
} from './objects/sectionObjects';

export const schemaTypes = [
  // Documents
  siteNavigation,
  siteFooter,
  siteSettings,
  homePage,
  contactPage,
  reviewsPage,
  serviceAreasPage,
  roofingMaterials,
  servicePage,
  // Core — Blog, Leads, Forms & Testimonials
  blogPost,
  lead,
  formConfig,
  testimonial,

  // --- PROJECT-SPECIFIC DOCUMENTS (register below) ---

  // Objects — shared
  seo,

  // Objects — nav
  navLink,
  navSubLink,

  // Objects — footer
  footerColumn,
  footerLink,
  socialLink,

  // Objects — items
  statItem,
  infoCardItem,
  serviceItem,
  timelineStep,
  faqItem,
  linkedCard,
  quoteCardItem,

  // Objects — page sections
  pageHero,
  ctaBanner,
  iconPointsSection,
  timelineSection,
  linkedCardsSection,
  infoCardsSection,
  editorialSection,
  comparisonRow,
  comparisonTableSection,
  bulletCardItem,
  bulletCardsSection,
  checklistItem,
  checklistSection,
  yelpReviewItem,
  yelpReviewsSection,
  liveReviewsSection,
  splitContentSection,
  quoteCardsSection,
  roofingMaterialsSection,
  faqsSection,
  formHelpOption,
  contactLink,
  reviewPlatformItem,
  previewImageItem,
];
