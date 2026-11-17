import type { PageSchema } from '../types';
import { HOME, ROOF_INSPECTIONS, CLAIMS } from './breadcrumbs';
import { CONTACT } from '~/config/contact';

export const inspectionsPages: PageSchema[] = [
  {
    name: 'HAAG Certified Inspection',
    path: '/roof-inspections/haag-certified-inspection',
    schemaType: 'Service',
    serviceType: 'HAAG Certified Roof Inspection',
    description:
      'Schedule a HAAG Certified roof inspection with R&C Roofing Contractors. Get specialized roof damage assessment and documented findings for your Oahu property.',
    faq: [
      {
        q: 'What is a HAAG Certified Inspector?',
        a: "A HAAG Certified Inspector has completed specialized forensic damage assessment training. R&C's Robert Pilato holds HAAG Certification #201408313.",
      },
      {
        q: 'Is this different from a standard roof inspection?',
        a: 'Yes. The inspector applies advanced diagnostic training to distinguish between normal wear and actual structural damage.',
      },
      {
        q: 'Do I need this inspection after every storm?',
        a: 'No. You should request this evaluation if you notice new leaks, displaced materials, or visible changes after severe weather.',
      },
      {
        q: 'Will this report prove my insurance claim is covered?',
        a: 'No. We provide objective contractor documentation of the damage, but your insurance carrier dictates all final coverage decisions.',
      },
      {
        q: 'Can R&C repair the roof after the inspection?',
        a: `Yes. We operate under ${CONTACT.license} and can execute the necessary repairs or full replacement.`,
      },
    ],
    breadcrumb: [
      HOME,
      ROOF_INSPECTIONS,
      { name: 'HAAG Certified Inspection', path: '/roof-inspections/haag-certified-inspection' },
    ],
  },
  {
    name: 'Pre-Purchase Roof Inspection',
    path: '/roof-inspections/pre-purchase-roof-inspection',
    schemaType: 'Service',
    serviceType: 'Pre-Purchase Roof Inspection',
    description:
      'Schedule a pre-purchase roof inspection on Oahu with R&C Roofing Contractors. Get a closer look at roof condition before moving forward with a real estate transaction.',
    faq: [
      {
        q: 'Is a roof inspection different from a general home inspection?',
        a: 'Yes. A dedicated roof inspection focuses strictly on the structural integrity of the roofing system rather than a broad property overview.',
      },
      {
        q: 'Can R&C tell me exactly how many years the roof has left?',
        a: 'No. We evaluate visible deterioration to determine if you need immediate repair or replacement rather than predicting an exact failure date.',
      },
      {
        q: 'Can the inspection findings be used during negotiations?',
        a: 'Yes. You can use our objective documentation and repair estimates to inform your discussions with the seller.',
      },
      {
        q: 'Does R&C inspect the attic?',
        a: 'Yes. We review accessible interior attic areas when they are highly relevant to a specific leak or roofing concern.',
      },
      {
        q: 'Can R&C complete repairs after the inspection?',
        a: `Yes. We operate under ${CONTACT.license} and can execute any necessary repairs if you purchase the property.`,
      },
    ],
    breadcrumb: [
      HOME,
      ROOF_INSPECTIONS,
      { name: 'Pre-Purchase Roof Inspection', path: '/roof-inspections/pre-purchase-roof-inspection' },
    ],
  },
  {
    name: "Pre-Listing / Seller's Roof Inspection",
    path: '/roof-inspections/pre-listing-roof-inspection',
    schemaType: 'Service',
    serviceType: 'Pre-Listing Roof Inspection',
    description:
      'Selling a home on Oahu? A pre-listing roof inspection from R&C helps you understand visible roof conditions before putting your property on the market.',
    faq: [
      {
        q: 'Do I have to repair everything R&C finds?',
        a: 'No. We outline the physical conditions we find, but you decide whether to repair, replace, or simply disclose the information to potential buyers.',
      },
      {
        q: 'Should I replace an older roof before listing my house?',
        a: 'Not automatically based on age alone. We evaluate the physical condition to determine if targeted repairs are sufficient or if a full replacement is structurally necessary.',
      },
      {
        q: "Is this different from the buyer's home inspection?",
        a: "Yes. This is a dedicated roofing evaluation you order before listing, whereas a buyer's general inspection is a broad property overview ordered later in the transaction.",
      },
      {
        q: 'Can R&C tell me what I am legally required to disclose?',
        a: 'No. We provide technical roofing facts, but you must direct all questions about legal disclosure obligations to your real estate professional.',
      },
      {
        q: 'Can R&C complete repairs before I list the home?',
        a: `Yes. We operate under ${CONTACT.license} and can execute any necessary roofing work prior to your sale.`,
      },
    ],
    breadcrumb: [
      HOME,
      ROOF_INSPECTIONS,
      { name: "Pre-Listing / Seller's Roof Inspection", path: '/roof-inspections/pre-listing-roof-inspection' },
    ],
  },
  {
    name: 'Storm & Wind Damage Inspection',
    path: '/roof-inspections/storm-and-wind-damage-inspection',
    schemaType: 'Service',
    serviceType: 'Storm and Wind Damage Roof Inspection',
    description:
      'Schedule a storm damage roof inspection on Oahu with R&C Roofing Contractors. Get HAAG Certified assessment and documentation of visible wind and roof damage.',
    faq: [
      {
        q: 'How do I know if my roof has wind damage?',
        a: 'Visible signs include missing materials, new leaks, or debris impact. Wind uplift often breaks seals without blowing shingles off entirely, which requires a professional inspection to identify.',
      },
      {
        q: 'Should I climb onto my roof after a storm?',
        a: 'No. Wet or damaged roofs create severe safety risks.',
      },
      {
        q: 'Can R&C document storm damage for an insurance claim?',
        a: 'Yes. We inspect accessible areas and provide objective contractor documentation of the visible damage.',
      },
      {
        q: 'Does homeowners insurance cover roof wind damage?',
        a: 'Coverage depends entirely on the terms and exclusions of your individual policy.',
      },
      {
        q: 'Should I have my roof inspected after every storm?',
        a: 'No. You only need an inspection if you notice a new leak, displaced materials, or visible debris impact after severe weather.',
      },
    ],
    breadcrumb: [
      HOME,
      ROOF_INSPECTIONS,
      { name: 'Storm & Wind Damage Inspection', path: '/roof-inspections/storm-and-wind-damage-inspection' },
    ],
  },
  {
    name: 'Annual Maintenance Inspection',
    path: '/roof-inspections/annual-maintenance-inspection',
    schemaType: 'Service',
    serviceType: 'Annual Roof Maintenance Inspection',
    description:
      'Schedule an annual roof maintenance inspection on Oahu with R&C Roofing Contractors. Identify visible wear, document roof conditions, and address developing problems before they become larger repairs.',
    faq: [
      {
        q: 'Does every roof need an annual inspection?',
        a: 'Not every roof has the same maintenance needs. Age, location, and environmental exposure dictate your ideal schedule, but an annual check provides consistent tracking.',
      },
      {
        q: 'Is a maintenance inspection only for older roofs?',
        a: 'No. Newer roofs can still develop localized issues around flashing, penetrations, or drainage areas before the main materials age.',
      },
      {
        q: 'Can R&C inspect multiple buildings for an HOA or commercial property?',
        a: 'Yes. We work with property managers and boards to evaluate multi-unit properties and provide contractor-side recommendations.',
      },
      {
        q: 'Should I schedule another inspection after a storm?',
        a: 'Yes. If you notice missing materials or a new leak after severe weather, request a dedicated storm damage inspection even if your annual check is not due.',
      },
      {
        q: 'Can R&C repair the damage found during maintenance?',
        a: `Yes. We operate under ${CONTACT.license} and can execute any targeted repairs necessary to extend your roof's lifespan.`,
      },
    ],
    breadcrumb: [
      HOME,
      ROOF_INSPECTIONS,
      { name: 'Annual Maintenance Inspection', path: '/roof-inspections/annual-maintenance-inspection' },
    ],
  },

  {
    name: 'Insurance Claim Help',
    path: '/claims',
    schemaType: 'Service',
    serviceType: 'Roof Insurance Claim Documentation',
    description:
      'Get roof insurance claim help from R&C Roofing Contractors on Oahu. We inspect roof damage, document findings, provide roofing scope information, and complete approved repair work.',
    faq: [
      {
        q: 'Should I call R&C before filing an insurance claim?',
        a: 'Yes. A professional inspection gives you the structural facts you need before deciding whether to file a claim with your carrier.',
      },
      {
        q: 'Can R&C tell me whether my roof damage is covered?',
        a: 'No. We identify the physical damage, but your insurance carrier determines coverage based entirely on the terms of your policy.',
      },
      {
        q: 'Does R&C negotiate with the insurance company?',
        a: 'No. We are not public adjusters. We provide contractor-side documentation and answer technical questions, but we do not negotiate settlements.',
      },
      {
        q: 'What if my insurance claim is denied?',
        a: 'Review your carrier’s explanation alongside your policy documents. If your carrier needs additional physical evidence, we can inspect the property again to document relevant conditions.',
      },
      {
        q: 'Can R&C complete the repair or replacement after the claim?',
        a: `Yes. We operate under ${CONTACT.license} and can execute the agreed-upon repair or full replacement once your project moves forward.`,
      },
    ],
    breadcrumb: [HOME, CLAIMS],
  },
];
