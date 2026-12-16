import type { PageSchema } from '../types';
import { HOME, CLAIMS } from './breadcrumbs';
import { CONTACT } from '~/config/contact';

export const claimsPages: PageSchema[] = [
  {
    name: 'How the Claim Process Works',
    path: '/claims/how-the-claim-process-works',
    schemaType: 'WebPage',
    description:
      'Learn how the roof insurance claim process works in Hawaii and where R&C Roofing can help with inspections, damage documentation, roofing scopes, and repairs.',
    faq: null,
    breadcrumb: [HOME, CLAIMS, { name: 'How the Claim Process Works', path: '/claims/how-the-claim-process-works' }],
  },
  {
    name: 'Denied or Underpaid Claims',
    path: '/claims/denied-or-underpaid-claims',
    schemaType: 'WebPage',
    description:
      'If your Hawaii roof claim was denied or the approved scope does not match the roofing work needed, R&C can inspect the roof and provide contractor-side documentation.',
    faq: [
      {
        q: 'What should I do if my insurance claim was denied?',
        a: 'Start by reviewing the carrier’s written explanation. If you need clarity on the physical condition of the roof itself, R&C can inspect the property and provide objective contractor-side findings.',
      },
      {
        q: 'Can R&C overturn a denied insurance claim?',
        a: 'No. We do not make insurance coverage decisions and cannot legally force a carrier to change their ruling. We simply provide the physical roof documentation.',
      },
      {
        q: 'What does it mean if the insurance estimate is lower than the contractor estimate?',
        a: 'This usually means the carrier and the contractor are using different scopes of work or project assumptions. We can explain what is required to fix your roof properly, but your carrier decides what costs they will cover.',
      },
      {
        q: 'Should I hire a public adjuster or an attorney?',
        a: 'R&C cannot advise you on legal representation or public adjusting. If you need help interpreting your policy or fighting a disputed denial, you should speak with a licensed insurance professional.',
      },
      {
        q: 'Can R&C complete the repairs if the claim gets reopened?',
        a: `Yes. We operate under ${CONTACT.license} and can execute the approved repair or full replacement once your project is cleared to move forward.`,
      },
    ],
    breadcrumb: [HOME, CLAIMS, { name: 'Denied or Underpaid Claims', path: '/claims/denied-or-underpaid-claims' }],
  },

  {
    name: 'My Roof Is Leaking',
    path: '/roof-problems/my-roof-is-leaking',
    schemaType: 'WebPage',
    description:
      'Roof leaking during rain on Oahu? See what to do now, how urgent the leak may be, what could be causing it, and how R&C Roofing finds the source.',
    faq: null,
    breadcrumb: [HOME, { name: 'My Roof Is Leaking', path: '/roof-problems/my-roof-is-leaking' }],
  },
];
