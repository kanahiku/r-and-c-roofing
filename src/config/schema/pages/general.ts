import type { PageSchema } from '../types';
import { HOME, ROOF_INSPECTIONS, SERVICES, MATERIALS, ABOUT } from './breadcrumbs';
import { CONTACT } from '~/config/contact';

export const generalPages: PageSchema[] = [
  {
    name: 'Homepage FAQ',
    path: '/',
    schemaType: 'FAQOnly',
    description: null,
    faq: [
      {
        q: 'How do I know if my roof needs repair or replacement?',
        a: 'Start with an inspection. R&C Roofing evaluates the condition and explains whether the problem requires a repair or a full replacement.',
      },
      {
        q: 'What is a HAAG Certified roof inspector?',
        a: 'HAAG certification requires specialized education and testing in roof damage assessment. Robert Pilato holds HAAG certification #201408313.',
      },
      {
        q: 'Can R&C Roofing inspect storm damage?',
        a: 'Yes. We can inspect visible roof damage immediately following a storm and provide documented findings for your records.',
      },
      {
        q: 'Can R&C Roofing help with a roof insurance claim?',
        a: 'We inspect and document roof damage and provide contractor-side information related to the roofing work. We do not act as public adjusters.',
      },
      {
        q: 'What roofing services do you provide?',
        a: 'We provide residential and commercial roof inspections, roof repairs, total roof replacements, new roof installations, and gutter installations.',
      },
      {
        q: 'Where does R&C Roofing provide service?',
        a: 'We are based in Honolulu and serve the entire Oahu area, including the South Shore (Waikiki, Kaimuki), Windward Oahu (Kailua, Kaneohe), Central Oahu (Mililani, Pearl City), and Leeward Oahu (Kapolei, Ewa Beach).',
      },
    ],
    breadcrumb: [HOME],
  },

  {
    name: 'Roof Inspections',
    path: '/roof-inspections',
    schemaType: 'Service',
    serviceType: 'Roof Inspection',
    description:
      'Get the facts before replacing your roof. R&C Roofing provides HAAG-certified inspections on Oahu to determine if you need a repair or a replacement.',
    faq: [
      {
        q: 'Will you automatically recommend a new roof?',
        a: 'No. We recommend a repair if a localized fix can safely address the problem while the surrounding roof remains serviceable.',
      },
      {
        q: 'Do I need to be home during the inspection?',
        a: 'Only if we need to access the interior of your property. We require you to be present if your concern involves a ceiling leak or an attic condition.',
      },
      {
        q: 'Can an inspection help with my insurance claim?',
        a: 'Yes. We document visible roofing conditions and provide contractor side information. R&C Roofing is not a public adjuster and does not negotiate settlements or guarantee claim outcomes.',
      },
      {
        q: 'Can R&C repair the roof after inspecting it?',
        a: `Yes. We operate under ${CONTACT.license}. Our crews can execute the necessary repairs or a full replacement if we find damage.`,
      },
      {
        q: 'How much does a roof inspection cost?',
        a: 'Pricing depends entirely on the property and the type of inspection requested. Contact us directly to confirm availability and pricing for your specific situation.',
      },
    ],
    breadcrumb: [HOME, ROOF_INSPECTIONS],
  },
  {
    name: 'Storm Damage on My Roof',
    path: '/roof-problems/storm-damage-on-my-roof',
    schemaType: 'WebPage',
    description:
      'Think a storm damaged your roof on Oahu? Learn what to check safely, what storm damage can look like, and how R&C Roofing determines whether repair, replacement, or insurance documentation may be needed.',
    faq: null,
    breadcrumb: [HOME, { name: 'Storm Damage on My Roof', path: '/roof-problems/storm-damage-on-my-roof' }],
  },
  {
    name: 'My Roof Is at End of Life',
    path: '/roof-problems/my-roof-is-at-end-of-life',
    schemaType: 'WebPage',
    description:
      'Wondering if your roof is at the end of its life? Learn the signs that may point to roof replacement, when repair may still make sense, and how R&C evaluates aging roofs on Oahu.',
    faq: null,
    breadcrumb: [HOME, { name: 'My Roof Is at End of Life', path: '/roof-problems/my-roof-is-at-end-of-life' }],
  },
  {
    name: 'My Insurance Claim Was Denied',
    path: '/roof-problems/my-insurance-claim-was-denied',
    schemaType: 'WebPage',
    description:
      'Was your roof insurance claim denied in Hawaii? Learn what to review next and how R&C can document roof conditions from the contractor side.',
    faq: null,
    breadcrumb: [HOME, { name: 'My Insurance Claim Was Denied', path: '/roof-problems/my-insurance-claim-was-denied' }],
  },
  {
    name: 'Buying or Selling a Home',
    path: '/roof-problems/buying-or-selling-a-home',
    schemaType: 'WebPage',
    description:
      'Buying or selling a home on Oahu? Learn what roof problems to look into before closing and how a roof inspection can clarify repair or replacement needs.',
    faq: null,
    breadcrumb: [HOME, { name: 'Buying or Selling a Home', path: '/roof-problems/buying-or-selling-a-home' }],
  },
  {
    name: 'Preparing for Hurricane Season',
    path: '/roof-problems/preparing-for-hurricane-season',
    schemaType: 'WebPage',
    description:
      'Prepare your Oahu roof for hurricane season. Learn what weather risks to expect, how to inspect for wind vulnerabilities, and how R&C Roofing helps protect your home.',
    faq: null,
    breadcrumb: [
      HOME,
      { name: 'Preparing for Hurricane Season', path: '/roof-problems/preparing-for-hurricane-season' },
    ],
  },

  {
    name: 'Our Story & Credentials',
    path: '/about/our-story',
    schemaType: 'AboutPage',
    description:
      'Learn the story behind R&C Roofing Contractors, the experience that shaped our inspection-first approach, and the roofing expertise behind our work on Oahu.',
    faq: null,
    breadcrumb: [HOME, ABOUT, { name: 'Our Story', path: '/about/our-story' }],
  },

  {
    name: 'Reviews',
    path: '/reviews',
    schemaType: 'WebPage',
    description:
      'Read customer reviews of R&C Roofing Contractors from Google, Yelp, and BBB and see what Oahu property owners say about their roofing experience.',
    faq: null,
    breadcrumb: [HOME, { name: 'Reviews', path: '/reviews' }],
  },

  {
    name: 'Roofing Materials',
    path: '/services/roofing-materials',
    schemaType: 'Service',
    serviceType: 'Roofing Material Consultation',
    description:
      'Compare roofing materials for Oahu properties, including metal, asphalt shingles, stone-coated steel, tile, slate, modified bitumen, and silicone roof coatings with R&C Roofing.',
    faq: [
      {
        q: 'What roofing materials does R&C install on Oahu?',
        a: 'We work with a variety of proven residential and commercial systems, including asphalt shingles, silicone roof coatings, modified bitumen, metal roofing, clay and concrete tile, stone-coated steel, and slate.',
      },
      {
        q: 'What is the best roofing material for a home on Oahu?',
        a: 'There is no single "best" material for every property. The right choice depends on your roof\'s design, neighborhood weather exposure, structural load capacity, and budget.',
      },
      {
        q: 'Does living near the ocean affect my roofing material choice?',
        a: 'Yes. Coastal salt air can accelerate corrosion on certain exposed metal fasteners, flashing, and finishes, making material and component selection critical for oceanfront properties.',
      },
      {
        q: 'Can I change to a different roofing material during a replacement?',
        a: 'Often yes, but it depends on your existing roof structure, roof pitch, and weight capacity. We evaluate these factors before recommending a material switch.',
      },
      {
        q: 'Should I choose my roofing material before scheduling an inspection?',
        a: "No. If you are unsure which material fits your property best, we can evaluate your roof's physical condition first and then discuss which options align with your project goals.",
      },
    ],
    breadcrumb: [HOME, SERVICES, MATERIALS],
  },
  {
    name: 'Homeowners',
    path: '/who-we-serve/homeowners',
    schemaType: 'WebPage',
    description:
      'Worried about your roof? R&C Roofing Contractors helps Oahu homeowners understand roof problems, compare repair and replacement options, and plan the right next step.',
    faq: [
      {
        q: 'I do not know whether I need a repair or replacement. Where should I start?',
        a: 'Start with an evaluation of the roof. R&C can look at the existing condition and explain whether a localized repair, larger project, or continued monitoring should be considered.',
      },
      {
        q: 'Will R&C recommend replacement if my roof can be repaired?',
        a: 'Recommendations are based strictly on the condition of the roof and the extent of the problem. A localized issue will always call for repair rather than an unnecessary complete replacement.',
      },
      {
        q: 'What roofing services does R&C provide for homeowners?',
        a: 'R&C provides roof inspections, roof repairs, roof replacements and new installations, gutter services, and multiple material options.',
      },
      {
        q: 'Do I need to know what is wrong before scheduling an inspection?',
        a: 'No. You can contact R&C with what you are seeing, and the roof can be evaluated from there.',
      },
    ],
    breadcrumb: [HOME, { name: 'Homeowners', path: '/who-we-serve/homeowners' }],
  },
  {
    name: 'Property Managers & AOAO / HOA Boards',
    path: '/who-we-serve/property-managers-aoao-hoa-boards',
    schemaType: 'WebPage',
    description:
      'Roofing support for Oahu property managers, AOAO and HOA boards. Get roof condition information, repair and replacement planning, project scopes, and multi-building roofing support from R&C Roofing.',
    faq: [
      {
        q: 'Does R&C work with AOAO and HOA boards?',
        a: 'Yes. Property managers and association boards are core customer groups for our commercial and multi-family roofing services.',
      },
      {
        q: 'Can R&C assess multiple buildings?',
        a: 'Multi-building roofing needs can be evaluated under an agreed project scope, helping management identify differences in condition and prioritize.',
      },
      {
        q: 'Can you help us plan which roofs should be addressed first?',
        a: 'R&C provides roofing condition information to help management and boards consider priorities, though final budgeting and capital-planning decisions remain with the association.',
      },
      {
        q: 'Can roofing work be completed in phases?',
        a: 'Potentially. Phasing depends on the roofing system, property configuration, project scope, material availability, and other site-specific factors.',
      },
      {
        q: 'Can R&C help with a reserve study?',
        a: 'R&C does not prepare reserve studies, but we provide condition data, proposed scopes, and pricing that may be useful to your reserve-study professionals.',
      },
    ],
    breadcrumb: [
      HOME,
      { name: 'Property Managers & AOAO / HOA Boards', path: '/who-we-serve/property-managers-aoao-hoa-boards' },
    ],
  },
  {
    name: 'General Contractors',
    path: '/who-we-serve/general-contractors',
    schemaType: 'WebPage',
    description:
      'Need a roofing subcontractor on Oahu? R&C Roofing Contractors works with general contractors on roofing scopes, scheduling, trade coordination, inspections, repairs, replacement, and new installation.',
    faq: [
      {
        q: 'Does R&C work as a roofing subcontractor for general contractors?',
        a: 'Yes. General contractors are a core client group for our commercial and residential subcontractor services.',
      },
      {
        q: 'What roofing work can R&C perform for a GC-led project?',
        a: 'We provide roofing inspections, roof repairs, roof replacements, new roof installation, and multiple material options.',
      },
      {
        q: 'Can R&C coordinate with mechanical and plumbing trades?',
        a: 'Yes. We coordinate roofing work where roof penetrations and other trade interfaces affect the roofing scope, while the GC maintains overall trade sequencing.',
      },
      {
        q: 'Can R&C meet our construction schedule?',
        a: 'We review requested schedules to determine whether roofing work can be coordinated within proposed project requirements before committing to timelines.',
      },
      {
        q: 'Can R&C help with material selection?',
        a: 'Yes, within our roofing scope. Projects requiring specialized architectural engineering or custom specifications should remain coordinated with project designers.',
      },
    ],
    breadcrumb: [HOME, { name: 'General Contractors', path: '/who-we-serve/general-contractors' }],
  },
  {
    name: 'Architects & Specifiers',
    path: '/who-we-serve/architects-and-specifiers',
    schemaType: 'WebPage',
    description:
      'Roofing support for Oahu architects and specifiers. Discuss roofing materials, constructability, product information, roof details, project requirements, and installation considerations with R&C Roofing Contractors.',
    faq: [
      {
        q: 'Can R&C help architects evaluate roofing materials?',
        a: 'Yes. R&C can provide contractor-side information about roofing materials and systems within our current installation capabilities, though final specification remains with project decision-makers.',
      },
      {
        q: 'Can R&C review roofing details before bidding?',
        a: 'Yes. We review available roofing information to identify contractor-side scope or constructability questions prior to bid finalized stages.',
      },
      {
        q: 'Can R&C provide wind-uplift information?',
        a: 'R&C provides available manufacturer and roofing-system information associated with the products we install. Project-specific wind design or structural calculations should remain with the licensed engineer.',
      },
      {
        q: 'Can R&C inspect an existing roof before we complete renovation drawings?',
        a: 'Yes. R&C provides HAAG Certified roof inspection services to help document visible existing roofing conditions for renovation or reroofing projects.',
      },
      {
        q: 'Can R&C suggest an alternative if a specified roofing product is unavailable?',
        a: 'Yes. We can identify available roofing alternatives within our capabilities and provide product information for the design team’s formal substitution approval process.',
      },
    ],
    breadcrumb: [HOME, { name: 'Architects & Specifiers', path: '/who-we-serve/architects-and-specifiers' }],
  },
  {
    name: 'Trustees & Estate Managers',
    path: '/who-we-serve/trustees-and-estate-managers',
    schemaType: 'WebPage',
    description:
      'Roofing assessments and contractor documentation for Oahu trustees and estate managers. Understand roof condition, deferred maintenance, repair priorities, replacement needs, and project costs with R&C Roofing.',
    faq: [
      {
        q: 'Can R&C provide a written assessment of a roof?',
        a: 'Yes. R&C provides roof inspection services and can document observable roofing conditions according to the agreed inspection scope.',
      },
      {
        q: 'Can a roof assessment help with an estate valuation?',
        a: 'Roofing information can help appraisers, trustees, or managers understand known roof conditions and possible expenses. However, R&C does not perform real estate or estate valuations.',
      },
      {
        q: 'Can R&C identify deferred roofing maintenance?',
        a: 'Yes. We can evaluate visible roofing conditions and identify items that may need repair, monitoring, or broader roofing consideration. Legal or fiduciary conclusions remain outside our role.',
      },
      {
        q: 'Do we need to replace an older roof immediately?',
        a: 'Not necessarily. Age alone does not determine the appropriate action. The physical condition of the system should always be evaluated first.',
      },
      {
        q: 'Can R&C work directly with our property manager or attorney?',
        a: 'R&C can coordinate roofing-related communication with authorized property representatives according to your estate’s requirements.',
      },
    ],
    breadcrumb: [HOME, { name: 'Trustees & Estate Managers', path: '/who-we-serve/trustees-and-estate-managers' }],
  },
];
