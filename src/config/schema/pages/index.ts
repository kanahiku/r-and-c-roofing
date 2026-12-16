import type { PageSchema } from '../types';
import { generalPages } from './general';
import { inspectionsPages } from './inspections';
import { claimsPages } from './claims';
import { materialsPages } from './materials';
import { servicesPages } from './services';

/**
 * Per-page schema.org data. Paths must match live routes (no trailing slash).
 * Swap or extend these lists for the next site.
 */
export const pages: PageSchema[] = [
  ...generalPages,
  ...inspectionsPages,
  ...claimsPages,
  ...materialsPages,
  ...servicesPages,
];
