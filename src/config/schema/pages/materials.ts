import type { PageSchema } from '../types';
import { HOME, SERVICES, MATERIALS } from './breadcrumbs';
import { CONTACT } from '~/config/contact';

export const materialsPages: PageSchema[] = [
  {
    name: 'Metal Roofing',
    path: '/services/roofing-materials/metal-roofing',
    schemaType: 'Service',
    serviceType: 'Metal Roofing Installation',
    description:
      'Explore metal roofing for Oahu homes and properties. Learn what to consider for coastal exposure, roof design, cost, installation, and material selection with R&C Roofing.',
    faq: null,
    breadcrumb: [
      HOME,
      SERVICES,
      MATERIALS,
      { name: 'Metal Roofing', path: '/services/roofing-materials/metal-roofing' },
    ],
  },
  {
    name: 'Asphalt Shingle Roofing',
    path: '/services/roofing-materials/asphalt-shingle-roofing',
    schemaType: 'Service',
    serviceType: 'Asphalt Shingle Roofing Installation',
    description:
      'Explore asphalt shingle roofing for Oahu homes. Compare shingle styles, wind resistance, weather performance, and professional installation with R&C.',
    faq: null,
    breadcrumb: [
      HOME,
      SERVICES,
      MATERIALS,
      { name: 'Asphalt Shingle Roofing', path: '/services/roofing-materials/asphalt-shingle-roofing' },
    ],
  },
  {
    name: 'Stone-Coated Steel Roofing',
    path: '/services/roofing-materials/stone-coated-steel-roofing',
    schemaType: 'Service',
    serviceType: 'Stone-Coated Steel Roofing Installation',
    description:
      'Explore stone-coated steel roofing for Oahu homes. Learn how it differs from other metal roofing, what to consider in Hawaii, and whether it fits your property.',
    faq: null,
    breadcrumb: [
      HOME,
      SERVICES,
      MATERIALS,
      { name: 'Stone-Coated Steel Roofing', path: '/services/roofing-materials/stone-coated-steel-roofing' },
    ],
  },
  {
    name: 'Tile Roofing (Clay & Concrete)',
    path: '/services/roofing-materials/tile-roofing',
    schemaType: 'Service',
    serviceType: 'Clay and Concrete Tile Roofing Installation',
    description:
      'Explore clay and concrete tile roofing for Oahu properties. Compare tile options, structural considerations, Hawaii conditions, costs, and installation with R&C Roofing.',
    faq: null,
    breadcrumb: [
      HOME,
      SERVICES,
      MATERIALS,
      { name: 'Tile Roofing (Clay & Concrete)', path: '/services/roofing-materials/tile-roofing' },
    ],
  },
  {
    name: 'Slate & Rubber Slate Roofing',
    path: '/services/roofing-materials/slate-roofing',
    schemaType: 'Service',
    serviceType: 'Slate and Rubber Slate Roofing Installation',
    description:
      'Explore slate and synthetic rubber slate roofing for Oahu properties. Learn about natural stone durability, lightweight alternatives, and expert installation with R&C.',
    faq: null,
    breadcrumb: [
      HOME,
      SERVICES,
      MATERIALS,
      { name: 'Slate & Rubber Slate Roofing', path: '/services/roofing-materials/slate-roofing' },
    ],
  },
  {
    name: 'Silicone Roof Coating',
    path: '/services/roofing-materials/silicone-roof-coating',
    schemaType: 'Service',
    serviceType: 'Silicone Roof Coating Application',
    description:
      'Explore silicone roof coating for Oahu properties. Learn when a coating can extend roof life, what to consider in Hawaii conditions, and how R&C Roofing approaches application.',
    faq: null,
    breadcrumb: [
      HOME,
      SERVICES,
      MATERIALS,
      { name: 'Silicone Roof Coating', path: '/services/roofing-materials/silicone-roof-coating' },
    ],
  },
  {
    name: 'Modified Bitumen Roofing',
    path: '/services/roofing-materials/modified-bitumen-roofing',
    schemaType: 'Service',
    serviceType: 'Modified Bitumen Roofing Installation',
    description:
      'Explore modified bitumen roofing for Oahu low-slope and flat roofs. Learn how it performs in Hawaii conditions, application methods, and what to consider for your property with R&C Roofing.',
    faq: null,
    breadcrumb: [
      HOME,
      SERVICES,
      MATERIALS,
      { name: 'Modified Bitumen Roofing', path: '/services/roofing-materials/modified-bitumen-roofing' },
    ],
  },

  {
    name: 'Roofing Services',
    path: '/services',
    schemaType: 'Service',
    serviceType: 'Roofing Services',
    description:
      'Explore our complete range of roofing services on Oahu. We provide licensed roof repairs, total replacements, and commercial roofing solutions.',
    faq: [
      {
        q: 'Are you a licensed and insured roofing contractor?',
        a: `Yes. R&C operates under ${CONTACT.license} and carries full general liability and workers’ compensation insurance.`,
      },
      {
        q: 'How do I know if I need a repair or a full replacement?',
        a: 'We rely on diagnostic facts gathered during a professional inspection. We recommend a full replacement only when a targeted repair is structurally impossible or financially irresponsible.',
      },
      {
        q: 'Do you handle the building permits for a new roof?',
        a: 'Yes. We manage the entire municipal permitting process for Oahu properties from start to finish.',
      },
      {
        q: 'What types of roofing materials do you install?',
        a: 'We install asphalt shingles, standing seam metal, stone-coated steel, concrete tile, and commercial roofing systems matched to your neighborhood microclimate.',
      },
      {
        q: 'How long does a standard roof replacement take?',
        a: 'Most residential roof replacements are completed in two to three days, while commercial timelines vary based on square footage and building complexity.',
      },
    ],
    breadcrumb: [HOME, SERVICES],
  },
];
