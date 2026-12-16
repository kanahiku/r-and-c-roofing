import { sanityClient } from '../../sanity/client';
import type { NavigationContent, RoofingMaterialItem } from '../types';
import { ROOFING_MATERIALS_HUB, normalizePath, validRoofingMaterials } from './servicePage';

export const NAVIGATION_QUERY = /* groq */ `
  {
    "header": *[_type == "siteNavigation" && _id == "singleton-navigation"][0] {
      "links": links[] {
        text,
        href,
        "links": subLinks[] { text, href },
        "columns": columns[] {
          title,
          "links": links[] { text, href }
        }
      },
      "actions": actions[] { variant, text, href },
      phone
    },
    "footer": *[_type == "siteNavigation" && _id == "singleton-navigation"][0] {
      "links": coalesce(columns, *[_type == "siteFooter" && _id == "singleton-footer"][0].columns)[] {
        title,
        "links": links[] { text, href }
      },
      "secondaryLinks": coalesce(secondaryLinks, *[_type == "siteFooter" && _id == "singleton-footer"][0].secondaryLinks)[] { text, href },
      "socialLinks": coalesce(socialLinks, *[_type == "siteFooter" && _id == "singleton-footer"][0].socialLinks)[] { ariaLabel, icon, href },
      "footNote": coalesce(footNote, *[_type == "siteFooter" && _id == "singleton-footer"][0].footNote)
    },
    "materials": *[_type == "roofingMaterials" && _id == "singleton-roofing-materials"][0].items[] {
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
  }
`;

export async function getSanityNavigationContent(): Promise<NavigationContent> {
  const result = await sanityClient.fetch<NavigationContent & { materials?: RoofingMaterialItem[] }>(NAVIGATION_QUERY);
  const materials = validRoofingMaterials(result.materials);
  if (!materials.length) return result;

  return {
    ...result,
    header: {
      ...result.header,
      links: result.header.links.map((link) => ({
        ...link,
        columns: link.columns?.map((column) => {
          if (column.title !== 'Materials') return column;
          const hub = column.links.find((item) => normalizePath(item.href) === ROOFING_MATERIALS_HUB);
          return {
            ...column,
            links: [
              ...(hub ? [hub] : [{ text: 'Roofing Materials', href: ROOFING_MATERIALS_HUB }]),
              ...materials.map((material) => ({ text: material.navTitle, href: material.href })),
            ],
          };
        }),
      })),
    },
  };
}
