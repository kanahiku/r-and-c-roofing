import { sanityClient } from '../../sanity/client';
import type { RoofingMaterialItem, ServicePageContent, ServiceSection, SplitContentSection } from '../types';
import { fillImageAlts } from '../imageAlt';
import { SEO_PROJECTION } from '../seo';
import {
  type FetchedImage,
  IMAGE_MOBILE_PROJECTION,
  IMAGE_PROJECTION,
  normalizeHeroImage,
  normalizeSplit,
  resolveSectionImage,
} from './shared';

export const SERVICE_PAGE_QUERY = /* groq */ `
  *[_type == "servicePage" && slug.current == $slug][0] {
    title,
    "slug": slug.current,
    ${SEO_PROJECTION},
    hero {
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
    },
    "sections": sections[_type != "faqsSection"] {
      _type,
      heading,
      intro,
      layout,
      display,
      title,
      paragraphs,
      featureLabel,
      column1,
      column2,
      column3,
      ctaText,
      ctaHref,
      linkText,
      linkHref,
      sources,
      imagePlaceholder,
      "image": {
        ${IMAGE_PROJECTION}
      },
      "items": select(
        _type == "linkedCardsSection" => items[] { title, description, linkText, href },
        _type == "bulletCardsSection" => items[] { title, items },
        _type == "checklistSection" => items[] { text },
        _type == "yelpReviewsSection" => items[] { name, reviewId, userId },
        _type == "quoteCardsSection" => items[] { name, quote },
        _type == "infoCardsSection" => items[] { title, description, icon, href },
        items[] { title, description, icon, href }
      ),
      "steps": steps[] { title, description, icon },
      "rows": rows[] { feature, cell1, cell2, cell3 }
    },
    faqs {
      title,
      "items": items[] { "title": question, "description": answer }
    },
    ctaBanner {
      title,
      subtitle,
      ctaText,
      ctaHref,
      showAfterHoursNote,
      extraLines,
      license
    }
  }
`;

const MATERIALS_CACHE_TTL_MS = 60_000;

let cachedMaterials: RoofingMaterialItem[] | null | undefined;
let cachedMaterialsAt = 0;
let materialsInFlight: Promise<RoofingMaterialItem[] | null> | undefined;

function getSanityRoofingMaterials(): Promise<RoofingMaterialItem[] | null> {
  if (cachedMaterials !== undefined && Date.now() - cachedMaterialsAt < MATERIALS_CACHE_TTL_MS) {
    return Promise.resolve(cachedMaterials);
  }
  if (materialsInFlight) return materialsInFlight;

  materialsInFlight = sanityClient
    .fetch<RoofingMaterialItem[] | null>(ROOFING_MATERIALS_QUERY)
    .then((items) => {
      cachedMaterials = items;
      cachedMaterialsAt = Date.now();
      return items;
    })
    .finally(() => {
      materialsInFlight = undefined;
    });

  return materialsInFlight;
}

export async function getSanityServicePage(slug: string): Promise<ServicePageContent | null> {
  const [page, rawMaterials] = await Promise.all([
    sanityClient.fetch<ServicePageContent | null>(SERVICE_PAGE_QUERY, { slug }),
    getSanityRoofingMaterials(),
  ]);
  if (!page) return null;

  const materials = validRoofingMaterials(rawMaterials);
  return fillImageAlts({
    ...page,
    sections: ((page.sections ?? []) as ServiceSection[]).map((section) => {
      const withImage = resolveSectionImage(section as ServiceSection & { image?: FetchedImage });
      const materialSection = resolveRoofingMaterialsSection(withImage, slug, materials);
      if (materialSection) return materialSection;
      const comparisonSection = resolveRoofingMaterialsComparison(withImage, slug, materials);
      if (comparisonSection) return comparisonSection;
      if (withImage._type !== 'splitContentSection') return withImage;
      return normalizeSplit(withImage as SplitContentSection);
    }),
    faqs: page.faqs?.items?.length ? page.faqs : undefined,
    hero: normalizeHeroImage(page.hero),
  });
}

export const ROOFING_MATERIALS_HUB = '/services/roofing-materials';

export const ROOFING_MATERIALS_QUERY = /* groq */ `
  *[_type == "roofingMaterials" && _id == "singleton-roofing-materials"][0].items[] {
    navTitle,
    title,
    description,
    linkText,
    comparisonLabel,
    comparisonCell1,
    comparisonCell2,
    comparisonCell3,
    "href": "/" + page->slug.current
  }
`;

export function normalizePath(path?: string) {
  if (!path) return '';
  return `/${path.replace(/^\/+|\/+$/g, '')}`;
}

export function validRoofingMaterials(materials?: RoofingMaterialItem[] | null): RoofingMaterialItem[] {
  return (materials ?? []).filter(
    (material) =>
      material?.navTitle &&
      material?.title &&
      material?.description &&
      material?.linkText &&
      normalizePath(material?.href).startsWith(`${ROOFING_MATERIALS_HUB}/`)
  );
}

export function resolveRoofingMaterialsSection(
  section: ServiceSection,
  slug: string,
  materials: RoofingMaterialItem[]
): ServiceSection | null {
  if (!materials.length) return null;

  const currentPath = normalizePath(slug);
  if (currentPath !== ROOFING_MATERIALS_HUB && !currentPath.startsWith(`${ROOFING_MATERIALS_HUB}/`)) return null;

  const heading = 'heading' in section ? section.heading.trim().toLowerCase() : '';
  const sectionType = (section as { _type: string })._type;
  const isCatalogSection =
    sectionType === 'roofingMaterialsSection' ||
    (sectionType === 'linkedCardsSection' &&
      (heading === 'choose your roofing material' || heading === 'explore other roofing materials'));
  if (!isCatalogSection) return null;

  const dynamicSection = section as ServiceSection & {
    heading: string;
    intro?: string;
    display?: 'cards' | 'directory';
  };

  return {
    _type: 'linkedCardsSection',
    heading: dynamicSection.heading,
    intro: dynamicSection.intro,
    display: dynamicSection.display ?? 'cards',
    items: materials
      .filter((material) => normalizePath(material.href) !== currentPath)
      .map(({ title, description, href, linkText }) => ({ title, description, href, linkText })),
  };
}

export function resolveRoofingMaterialsComparison(
  section: ServiceSection,
  slug: string,
  materials: RoofingMaterialItem[]
): ServiceSection | null {
  if (!materials.length) return null;
  if (normalizePath(slug) !== ROOFING_MATERIALS_HUB) return null;
  if (section._type !== 'comparisonTableSection') return null;

  const heading = section.heading.trim().toLowerCase();
  if (heading !== 'compare your options at a glance') return null;

  const rows = materials
    .filter((material) => material.comparisonCell1 && material.comparisonCell2)
    .map((material) => ({
      feature: material.comparisonLabel || material.title,
      cell1: material.comparisonCell1 as string,
      cell2: material.comparisonCell2 as string,
      cell3: material.comparisonCell3,
    }));

  if (!rows.length) return null;
  return { ...section, rows };
}
