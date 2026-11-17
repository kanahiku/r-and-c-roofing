import type { PageSchema } from '../types';
import { HOME, SERVICES } from './breadcrumbs';

export const servicesPages: PageSchema[] = [
  {
    name: 'Roof Repair',
    path: '/services/roof-repair',
    schemaType: 'Service',
    serviceType: 'Roof Repair',
    description:
      'Need roof repair on Oahu? R&C Roofing Contractors repairs leaks, damaged shingles, flashing problems, and other localized roof issues. Schedule an inspection.',
    faq: null,
    breadcrumb: [HOME, SERVICES, { name: 'Roof Repair', path: '/services/roof-repair' }],
  },
  {
    name: 'Roof Replacement & New Installation',
    path: '/services/roof-replacement-and-new-installation',
    schemaType: 'Service',
    serviceType: 'Roof Replacement and New Installation',
    description:
      'Planning a roof replacement or new roof installation on Oahu? R&C Roofing Contractors installs residential and commercial roofing systems for Hawaii properties.',
    faq: null,
    breadcrumb: [
      HOME,
      SERVICES,
      { name: 'Roof Replacement & New Installation', path: '/services/roof-replacement-and-new-installation' },
    ],
  },
  {
    name: 'Residential Roofing',
    path: '/services/residential-roofing',
    schemaType: 'Service',
    serviceType: 'Residential Roofing',
    description:
      'Explore residential roofing services on Oahu from R&C Roofing Contractors, including roof repair, replacement, inspections, gutters, and roofing material options.',
    faq: null,
    breadcrumb: [HOME, SERVICES, { name: 'Residential Roofing', path: '/services/residential-roofing' }],
  },
  {
    name: 'Commercial Roofing',
    path: '/services/commercial-roofing',
    schemaType: 'Service',
    serviceType: 'Commercial Roofing',
    description:
      'Commercial roofing services on Oahu from R&C Roofing Contractors. We provide roof inspections, repairs, replacement, and roofing support for property owners and project teams.',
    faq: null,
    breadcrumb: [HOME, SERVICES, { name: 'Commercial Roofing', path: '/services/commercial-roofing' }],
  },
  {
    name: 'Gutter Installation & Repair',
    path: '/services/gutter-installation-and-repair',
    schemaType: 'Service',
    serviceType: 'Gutter Installation and Repair',
    description:
      'Need new gutters on Oahu? R&C Roofing Contractors provides gutter installation and gutter services for Hawaii homes and properties. Request an estimate.',
    faq: null,
    breadcrumb: [
      HOME,
      SERVICES,
      { name: 'Gutter Installation & Repair', path: '/services/gutter-installation-and-repair' },
    ],
  },

  {
    name: 'Contact',
    path: '/contact',
    schemaType: 'ContactPage',
    description:
      'Contact R&C Roofing Contractors in Honolulu for roof inspections, repairs, replacements, storm damage, commercial roofing, gutters, and other roofing needs.',
    faq: null,
    breadcrumb: [HOME, { name: 'Contact', path: '/contact' }],
  },
];
