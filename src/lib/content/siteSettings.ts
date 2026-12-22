import { sanityClient } from '~/lib/sanity/client';
import type { BusinessSchema } from '~/config/schema/types';

interface SiteSettingsDoc {
  businessName?: string;
  businessType?: string;
  description?: string;
  phone?: string;
  email?: string;
  priceRange?: string;
  address?: { street?: string; city?: string; region?: string; postalCode?: string; country?: string };
  hours?: { days?: string[]; opens?: string; closes?: string }[];
  serviceArea?: string;
  logo?: string;
  geo?: { lat?: number; lng?: number };
  mapUrl?: string;
  socialLinks?: string[];
  defaultOgImage?: string;
}

const QUERY = /* groq */ `*[_type == "siteSettings" && _id == "singleton-site-settings"][0] {
  businessName, businessType, description, phone, email, priceRange, address, hours, serviceArea,
  "logo": logo.asset->url, geo, mapUrl, socialLinks, "defaultOgImage": defaultOgImage.asset->url
}`;

const CACHE_TTL_MS = 60_000;

let cachedValue: SiteSettingsDoc | null | undefined;
let cachedAt = 0;
let inFlight: Promise<SiteSettingsDoc | null> | undefined;

/** Site Settings singleton from Sanity (null when missing or Sanity is unreachable). */
export function getSiteSettings(): Promise<SiteSettingsDoc | null> {
  if (cachedValue !== undefined && Date.now() - cachedAt < CACHE_TTL_MS) {
    return Promise.resolve(cachedValue);
  }
  if (inFlight) return inFlight;

  inFlight = sanityClient
    .fetch<SiteSettingsDoc | null>(QUERY)
    .then((doc) => {
      if (doc) {
        cachedValue = doc;
        cachedAt = Date.now();
      }
      return doc;
    })
    .catch(() => null)
    .finally(() => {
      inFlight = undefined;
    });

  return inFlight;
}

export type BusinessOverrides = Partial<BusinessSchema> & {
  logo?: string;
  geo?: { '@type': 'GeoCoordinates'; latitude: number; longitude: number };
  hasMap?: string;
};

/** Maps Site Settings onto the code defaults. Only fields filled in Sanity override the defaults. */
export function settingsToBusiness(s: SiteSettingsDoc | null): BusinessOverrides {
  if (!s) return {};
  const out: BusinessOverrides = {};
  if (s.businessName) out.name = s.businessName;
  if (s.businessType) out.businessType = s.businessType;
  if (s.description) out.description = s.description;
  if (s.phone) out.telephone = s.phone;
  if (s.email) out.email = s.email;
  if (s.priceRange) out.priceRange = s.priceRange;
  const a = s.address;
  if (a?.street && a.city) {
    out.address = {
      streetAddress: a.street,
      addressLocality: a.city,
      addressRegion: a.region ?? '',
      postalCode: a.postalCode ?? '',
      addressCountry: a.country ?? 'US',
    };
  }
  const hours = (s.hours ?? []).filter((h) => h.days?.length && h.opens && h.closes);
  if (hours.length) {
    out.openingHoursSpecification = hours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.days!,
      opens: h.opens!,
      closes: h.closes!,
    }));
  }
  if (s.serviceArea) out.areaServed = { '@type': 'AdministrativeArea', name: s.serviceArea };
  if (s.socialLinks?.length) out.sameAs = s.socialLinks;
  if (s.logo) out.logo = s.logo;
  if (s.geo?.lat && s.geo?.lng) out.geo = { '@type': 'GeoCoordinates', latitude: s.geo.lat, longitude: s.geo.lng };
  if (s.mapUrl) out.hasMap = s.mapUrl;
  return out;
}
