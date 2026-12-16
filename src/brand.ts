/**
 * Brand tokens — R&C Roofing Contractors.
 *
 * Pattern matches `astro-sanity-boilerplate/src/brand.ts` and `kuroda-massic-test/src/brand.ts`:
 * - `CustomStyles.astro` injects `brandStylesheet()` (`--aw-*` + `--ms-*` from `src/brand-v3.ts`).
 * - `astro.config.ts` and `Layout.astro` read `brandFontConfig()`.
 */

import { msVariables } from './brand-v3';

export const brand = {
  fonts: {
    /** DM Sans — headings. */
    heading: {
      name: 'DM Sans',
      cssVariable: '--font-dm-sans',
      provider: 'google' as const,
      weights: ['400'] as [string, ...string[]],
      styles: ['normal'] as ['normal', ...'normal'[]],
      subsets: ['latin'] as [string, ...string[]],
      fallbacks: ['sans-serif'] as [string, ...string[]],
    },
    /** Manrope — body copy, labels, buttons. */
    body: {
      name: 'Manrope',
      cssVariable: '--font-manrope',
      provider: 'google' as const,
      weights: ['200 800'] as [string, ...string[]],
      styles: ['normal'] as ['normal', ...'normal'[]],
      subsets: ['latin'] as [string, ...string[]],
      fallbacks: ['sans-serif'] as [string, ...string[]],
    },
  },

  /**
   * Color Palette (R&C Roofing):
   * #EDD974 - Gold/Yellow (Primary CTA, Accent)
   * #000000 - Black (Navbar, Footer, Dark sections)
   * #222222 - Charcoal (Headings, Dark cards)
   * #444444 - Subtle black (Body / muted text on light sections)
   * #4F5E65 - Slate (legacy primary)
   * #A2AFB5 - Muted slate (legacy secondary)
   * #FFFFFF - White (Page bg)
   * #FAFAFA - Light grey (Section bg)
   * #F5ECBD - Soft gold (CTA band bg)
   * #082244 - Navy (Dark mode page bg)
   */
  colors: {
    accent: '#EDD974',
    accentHover: '#D4BC57',
    heading: '#222222',
    defaultText: '#444444',
    muted: '#444444',
    mutedDark: '#A2AFB5',
    page: '#FFFFFF',
    sectionGrey: '#FAFAFA',
    sectionDark: '#000000',
    card: '#FFFFFF',
    cardDark: '#222222',
    ctaBg: '#F5ECBD',
    primary: '#4F5E65',
    secondary: '#A2AFB5',
    secondaryDark: '#CBBA63',
    navy: '#082244',
    navyGrey: '#0C2D5A',
    white: '#FFFFFF',
    black: '#000000',
    darkHeading: '#F7FAFC',
    darkDefault: '#E2E8F0',
    hrLight: '#E2E8F0',
    faqToggleBorderLight: '#D1D5DB',
    faqToggleTextLight: '#6B7280',
  },

  type: {
    h1: { size: '56px', mobile: '42px', lineHeight: '1.05', tracking: '-0.05em' },
    h2: { size: '40px', mobile: '26px', lineHeight: '1.1', tracking: '-0.05em' },
    h3: { size: '24px', mobile: '20px', lineHeight: '1.3', tracking: '0' },
    h4: { size: '18px', mobile: '16px', lineHeight: '1.3', tracking: '0' },
    body: { size: '17px', mobile: '16px', lineHeight: '1.6', tracking: '0' },
    bodyLg: { size: '17px', mobile: '16px', lineHeight: '1.6', tracking: '0' },
    button: { size: '15px', mobile: '15px', lineHeight: '1.375', tracking: '0' },
    small: { size: '14px', mobile: '13px', lineHeight: '1.6', tracking: '0' },
  },

  layout: {
    maxWidth: '1400px',
    paddingX: '1.5rem',
    sectionPaddingMobile: '2rem',
    sectionPaddingDesktop: '5rem',
    readingWidth: '48rem',
  },

  radius: {
    base: '0px',
    full: '0px',
  },

  motif: {
    heroOpacity: 0.1,
    darkOpacity: 0.12,
    greyOpacity: 0.08,
    whiteOpacity: 0.08,
    ctaOpacity: 0.02,
    ctaColor: '#000000',
  },
} as const;

export type Brand = typeof brand;

/** Strip # and expand 3-digit hex. */
export function hexToChannels(hex: string): string {
  const raw = hex.replace('#', '').trim();
  const h =
    raw.length === 3
      ? raw
          .split('')
          .map((c) => c + c)
          .join('')
      : raw;
  const n = Number.parseInt(h, 16);
  if (Number.isNaN(n)) return '0 0 0';
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** `rgb(237 217 116)` or `rgb(237 217 116 / 50%)`. */
export function rgb(hex: string, alpha?: number): string {
  const channels = hexToChannels(hex);
  if (alpha === undefined) return `rgb(${channels})`;
  const a = alpha <= 1 ? `${Math.round(alpha * 100)}%` : String(alpha);
  return `rgb(${channels} / ${a})`;
}

function rootVars(b: Brand): string {
  const { colors: c, fonts: f, layout: l, motif: m, radius: r, type: t } = b;
  const accent = rgb(c.accent);
  const accentHover = rgb(c.accentHover);

  return `
    --aw-font-sans: var(${f.body.cssVariable});
    --aw-font-serif: var(${f.body.cssVariable});
    --aw-font-heading: var(${f.heading.cssVariable});

    --aw-text-h1: ${t.h1.size};
    --aw-text-h1-mobile: ${t.h1.mobile};
    --aw-leading-h1: ${t.h1.lineHeight};
    --aw-text-h2: ${t.h2.size};
    --aw-text-h2-mobile: ${t.h2.mobile};
    --aw-leading-h2: ${t.h2.lineHeight};
    --aw-text-h3: ${t.h3.size};
    --aw-text-h3-mobile: ${t.h3.mobile};
    --aw-text-h4: ${t.h4.size};
    --aw-text-h4-mobile: ${t.h4.mobile};
    --aw-text-body: ${t.body.size};
    --aw-text-body-lg: ${t.bodyLg.size};
    --aw-leading-body: ${t.body.lineHeight};
    --aw-text-button: ${t.button.size};
    --aw-text-small: ${t.small.size};

    --aw-layout-max-width: ${l.maxWidth};
    --aw-layout-padding-x: ${l.paddingX};
    --aw-section-padding-mobile: ${l.sectionPaddingMobile};
    --aw-section-padding-desktop: ${l.sectionPaddingDesktop};
    --aw-reading-width: ${l.readingWidth};

    --aw-color-primary: ${rgb(c.primary)};
    --aw-color-secondary: ${rgb(c.secondary)};
    --aw-color-accent: ${accent};
    --aw-color-accent-hover: ${accentHover};

    --aw-color-text-heading: ${rgb(c.heading)};
    --aw-color-text-default: ${rgb(c.defaultText)};
    --aw-color-text-muted: ${rgb(c.muted)};
    --aw-color-bg-page: ${rgb(c.page)};
    --aw-color-bg-section-white: ${rgb(c.page)};
    --aw-color-bg-section-grey: ${rgb(c.sectionGrey)};
    --aw-color-bg-section-dark: ${rgb(c.sectionDark)};
    --aw-color-bg-card-dark: ${rgb(c.cardDark)};
    --aw-color-bg-card-light: ${rgb(c.accent, 0.5)};
    --aw-color-bg-cta: ${rgb(c.ctaBg)};

    --aw-color-card-heading-dark: ${rgb(c.white)};
    --aw-color-card-body-dark: ${rgb(c.white, 0.6)};
    --aw-color-card-link-dark: var(--aw-color-accent);

    --aw-color-card-heading-light: var(--aw-color-text-heading);
    --aw-color-card-body-light: var(--aw-color-text-muted);
    --aw-color-card-link-light: var(--aw-color-text-heading);

    --aw-color-card-border-dark: ${rgb(c.accent, 0.6)};
    --aw-color-card-border-light: transparent;

    /* Outlined card (white bg + border — clean/modern style) */
    --aw-color-bg-card-outlined: ${rgb(c.white)};
    --aw-color-card-border-outlined: ${rgb(c.black, 0.12)};
    --aw-color-card-heading-outlined: var(--aw-color-text-heading);
    --aw-color-card-body-outlined: var(--aw-color-text-muted);
    --aw-color-card-link-outlined: var(--aw-color-text-heading);

    /* Glass card (frosted / semi-transparent — for dark sections) */
    --aw-color-bg-card-glass: ${rgb(c.white, 0.08)};
    --aw-color-card-border-glass: ${rgb(c.white, 0.15)};
    --aw-color-card-heading-glass: ${rgb(c.white)};
    --aw-color-card-body-glass: ${rgb(c.white, 0.7)};
    --aw-color-card-link-glass: var(--aw-color-accent);

    /* Button Colors */
    --aw-color-btn-primary-bg: var(--aw-color-accent);
    --aw-color-btn-primary-text: ${rgb(c.black)};
    --aw-color-btn-primary-border: var(--aw-color-accent);
    --aw-color-btn-primary-bg-hover: var(--aw-color-accent-hover);
    --aw-color-btn-primary-text-hover: ${rgb(c.black)};
    --aw-color-btn-primary-border-hover: var(--aw-color-accent-hover);

    --aw-color-btn-secondary-bg: transparent;
    --aw-color-btn-secondary-text: ${rgb(c.black)};
    --aw-color-btn-secondary-border: ${rgb(c.black)};
    --aw-color-btn-secondary-bg-hover: ${rgb(c.black)};
    --aw-color-btn-secondary-text-hover: ${rgb(c.white)};
    --aw-color-btn-secondary-border-hover: ${rgb(c.black)};

    --aw-color-btn-ghost-light-bg: transparent;
    --aw-color-btn-ghost-light-text: ${rgb(c.black)};
    --aw-color-btn-ghost-light-border: ${rgb(c.black)};
    --aw-color-btn-ghost-light-bg-hover: ${rgb(c.black)};
    --aw-color-btn-ghost-light-text-hover: ${rgb(c.white)};
    --aw-color-btn-ghost-light-border-hover: ${rgb(c.black)};

    --aw-color-btn-ghost-dark-bg: transparent;
    --aw-color-btn-ghost-dark-text: ${rgb(c.white)};
    --aw-color-btn-ghost-dark-border: var(--aw-color-accent);
    --aw-color-btn-ghost-dark-bg-hover: var(--aw-color-accent);
    --aw-color-btn-ghost-dark-text-hover: ${rgb(c.black)};
    --aw-color-btn-ghost-dark-border-hover: var(--aw-color-accent);

    --aw-color-btn-link: var(--aw-color-accent);
    --aw-color-btn-link-hover: var(--aw-color-accent-hover);

    /* Headline Colors */
    --aw-color-headline-light: var(--aw-color-text-heading);
    --aw-color-headline-dark: ${rgb(c.white)};
    --aw-color-headline-subtitle-light: var(--aw-color-text-muted);
    --aw-color-headline-subtitle-dark: ${rgb(c.white, 0.7)};

    /* Timeline Colors */
    --aw-color-timeline-icon-light: var(--aw-color-text-heading);
    --aw-color-timeline-icon-border-light: transparent;
    --aw-color-timeline-icon-bg-light: var(--aw-color-bg-cta);
    --aw-color-timeline-step-light: var(--aw-color-text-muted);
    --aw-color-timeline-title-light: var(--aw-color-text-heading);
    --aw-color-timeline-desc-light: var(--aw-color-text-muted);

    --aw-color-timeline-icon-dark: var(--aw-color-text-heading);
    --aw-color-timeline-icon-border-dark: transparent;
    --aw-color-timeline-icon-bg-dark: var(--aw-color-bg-cta);
    --aw-color-timeline-title-dark: ${rgb(c.white)};
    --aw-color-timeline-desc-dark: ${rgb(c.white, 0.6)};

    /* Testimonials Colors */
    --aw-color-testimonial-card-bg-light: ${rgb(c.accent, 0.5)};
    --aw-color-testimonial-card-border-light: transparent;
    --aw-color-testimonial-text-light: var(--aw-color-text-muted);
    --aw-color-testimonial-name-light: var(--aw-color-text-heading);
    --aw-color-testimonial-job-light: var(--aw-color-text-muted);
    --aw-color-testimonial-hr-light: ${rgb(c.hrLight)};

    --aw-color-testimonial-card-bg-dark: ${rgb(c.white, 0.05)};
    --aw-color-testimonial-card-border-dark: ${rgb(c.white, 0.15)};
    --aw-color-testimonial-text-dark: ${rgb(c.white, 0.7)};
    --aw-color-testimonial-name-dark: ${rgb(c.white)};
    --aw-color-testimonial-job-dark: ${rgb(c.white, 0.5)};
    --aw-color-testimonial-hr-dark: ${rgb(c.white, 0.1)};

    /* FAQ Colors */
    --aw-color-faq-border-light: ${rgb(c.accent, 0.45)};
    --aw-color-faq-question-light: var(--aw-color-text-heading);
    --aw-color-faq-answer-light: var(--aw-color-text-muted);
    --aw-color-faq-toggle-border-light: ${rgb(c.faqToggleBorderLight)};
    --aw-color-faq-toggle-text-light: ${rgb(c.faqToggleTextLight)};
    --aw-color-faq-toggle-active-light: var(--aw-color-accent);

    --aw-color-faq-border-dark: ${rgb(c.white, 0.2)};
    --aw-color-faq-question-dark: ${rgb(c.white)};
    --aw-color-faq-answer-dark: var(--aw-color-accent);
    --aw-color-faq-toggle-border-dark: ${rgb(c.white, 0.3)};
    --aw-color-faq-toggle-text-dark: ${rgb(c.white, 0.5)};
    --aw-color-faq-toggle-active-dark: var(--aw-color-accent);

    /* Projects Section Colors */
    --aw-color-projects-card-bg-light: ${rgb(c.accent, 0.5)};
    --aw-color-projects-card-border-light: transparent;
    --aw-color-projects-title-light: var(--aw-color-text-heading);
    --aw-color-projects-desc-light: var(--aw-color-text-muted);

    --aw-color-projects-card-bg-dark: ${rgb(c.cardDark)};
    --aw-color-projects-card-border-dark: ${rgb(c.accent, 0.6)};
    --aw-color-projects-title-dark: ${rgb(c.white)};
    --aw-color-projects-desc-dark: ${rgb(c.white, 0.6)};

    --aw-color-bg-page-dark: ${rgb(c.navy)};

    --aw-color-motif-hero: var(--aw-color-accent);
    --aw-color-motif-dark: var(--aw-color-accent);
    --aw-color-motif-grey: var(--aw-color-accent);
    --aw-color-motif-white: var(--aw-color-accent);
    --aw-color-motif-cta: ${rgb(m.ctaColor)};

    --aw-opacity-motif-hero: ${m.heroOpacity};
    --aw-opacity-motif-dark: ${m.darkOpacity};
    --aw-opacity-motif-grey: ${m.greyOpacity};
    --aw-opacity-motif-white: ${m.whiteOpacity};
    --aw-opacity-motif-cta: ${m.ctaOpacity};

    --aw-shadow-card: none;
    --aw-shadow-header: 0 0.25rem 3.5rem 0 color-mix(in srgb, var(--aw-color-accent) 16%, transparent);
    --aw-border-card: rgba(255, 255, 255, 0.16);

    /* Corner radius — all rounded-* utilities read these. 0 = sharp edges. */
    --aw-radius: ${r.base};
    --aw-radius-full: ${r.full};
  `.trim();
}

function darkVars(b: Brand): string {
  const { colors: c, fonts: f, motif: m } = b;
  const accent = rgb(c.accent);

  return `
    --aw-font-sans: var(${f.body.cssVariable});
    --aw-font-serif: var(${f.body.cssVariable});
    --aw-font-heading: var(${f.heading.cssVariable});

    --aw-color-primary: ${accent};
    --aw-color-secondary: ${rgb(c.secondaryDark)};
    --aw-color-accent: ${accent};
    --aw-color-accent-hover: ${rgb(c.accentHover)};

    --aw-color-text-heading: ${rgb(c.darkHeading)};
    --aw-color-text-default: ${rgb(c.darkDefault)};
    --aw-color-text-muted: ${rgb(c.mutedDark)};
    --aw-color-bg-page: ${rgb(c.navy)};
    --aw-color-bg-section-white: ${rgb(c.navy)};
    --aw-color-bg-section-grey: ${rgb(c.navyGrey)};
    --aw-color-bg-section-dark: ${rgb(c.sectionDark)};
    --aw-color-bg-card-dark: ${rgb(c.cardDark)};
    --aw-color-bg-card-light: ${rgb(c.navyGrey)};
    --aw-color-bg-cta: ${rgb(c.ctaBg)};

    --aw-color-card-heading-dark: ${rgb(c.white)};
    --aw-color-card-body-dark: ${rgb(c.white, 0.6)};
    --aw-color-card-link-dark: var(--aw-color-accent);

    --aw-color-card-heading-light: ${rgb(c.darkHeading)};
    --aw-color-card-body-light: ${rgb(c.mutedDark)};
    --aw-color-card-link-light: var(--aw-color-accent);

    --aw-color-card-border-dark: ${rgb(c.accent, 0.6)};
    --aw-color-card-border-light: ${rgb(c.accent, 0.5)};

    /* Button Colors (Dark Mode) */
    --aw-color-btn-primary-bg: var(--aw-color-accent);
    --aw-color-btn-primary-text: ${rgb(c.black)};
    --aw-color-btn-primary-border: var(--aw-color-accent);
    --aw-color-btn-primary-bg-hover: var(--aw-color-accent-hover);
    --aw-color-btn-primary-text-hover: ${rgb(c.black)};
    --aw-color-btn-primary-border-hover: var(--aw-color-accent-hover);

    --aw-color-btn-secondary-bg: transparent;
    --aw-color-btn-secondary-text: ${rgb(c.white)};
    --aw-color-btn-secondary-border: ${rgb(c.white)};
    --aw-color-btn-secondary-bg-hover: ${rgb(c.white)};
    --aw-color-btn-secondary-text-hover: ${rgb(c.black)};
    --aw-color-btn-secondary-border-hover: ${rgb(c.white)};

    --aw-color-btn-ghost-light-bg: transparent;
    --aw-color-btn-ghost-light-text: ${rgb(c.black)};
    --aw-color-btn-ghost-light-border: ${rgb(c.black)};
    --aw-color-btn-ghost-light-bg-hover: ${rgb(c.black)};
    --aw-color-btn-ghost-light-text-hover: ${rgb(c.white)};
    --aw-color-btn-ghost-light-border-hover: ${rgb(c.black)};

    --aw-color-btn-ghost-dark-bg: transparent;
    --aw-color-btn-ghost-dark-text: ${rgb(c.white)};
    --aw-color-btn-ghost-dark-border: var(--aw-color-accent);
    --aw-color-btn-ghost-dark-bg-hover: var(--aw-color-accent);
    --aw-color-btn-ghost-dark-text-hover: ${rgb(c.black)};
    --aw-color-btn-ghost-dark-border-hover: var(--aw-color-accent);

    --aw-color-btn-link: var(--aw-color-accent);
    --aw-color-btn-link-hover: var(--aw-color-accent-hover);

    --aw-color-motif-hero: var(--aw-color-accent);
    --aw-color-motif-dark: var(--aw-color-accent);
    --aw-color-motif-grey: var(--aw-color-accent);
    --aw-color-motif-white: var(--aw-color-accent);
    --aw-color-motif-cta: ${rgb(m.ctaColor)};

    --aw-opacity-motif-hero: ${m.heroOpacity};
    --aw-opacity-motif-dark: ${m.darkOpacity};
    --aw-opacity-motif-grey: ${m.greyOpacity};
    --aw-opacity-motif-white: ${m.whiteOpacity};
    --aw-opacity-motif-cta: ${m.ctaOpacity};
  `.trim();
}

/** Full stylesheet injected by CustomStyles.astro. */
export function brandStylesheet(b: Brand = brand): string {
  const accent = rgb(b.colors.accent, 0.3);
  const msDecls = Object.entries(msVariables)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n');
  return `:root {
  ${rootVars(b)}

  /* Website Builder Design Variables v3 (--ms-*, from src/brand-v3.ts) */
${msDecls}

  ::selection {
    background-color: ${accent};
  }
}

.dark {
  ${darkVars(b)}

  ::selection {
    background-color: ${accent};
    color: snow;
  }
}`;
}

/** Astro Fonts API entries — used by astro.config.ts and Layout.astro. */
export function brandFontConfig() {
  const { heading, body } = brand.fonts;
  return [
    {
      name: heading.name,
      cssVariable: heading.cssVariable,
      provider: heading.provider,
      weights: heading.weights,
      styles: heading.styles,
      subsets: heading.subsets,
      fallbacks: heading.fallbacks,
      preload: true,
    },
    {
      name: body.name,
      cssVariable: body.cssVariable,
      provider: body.provider,
      weights: body.weights,
      styles: body.styles,
      subsets: body.subsets,
      fallbacks: body.fallbacks,
      preload: true,
    },
  ];
}
