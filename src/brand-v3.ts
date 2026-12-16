/**
 * Website Builder Design Variables v3 — R&C Roofing Contractors.
 *
 * Follows "Website Builder Design Variables v3" (same structure as kuroda-massic-test/src/brand-v3.ts).
 * `src/brand.ts` remains the live source for existing `--aw-*` tokens and
 * emits `msVariables` from this file into `:root` so `@massic/sections` reads the v3 contract.
 *
 * Every value has a `kind`:
 *   defined  the team picks it
 *   read     read from the existing site, always wins
 *   custom   read from the site but not a preset; kept as-is, never rounded
 *   derived  worked out by a doc rule
 *   fixed    same on every site
 *   todo     not verified yet; doc default used, check on the homepage
 *
 * Order:
 *   1 picks  2 colours  3 fonts  4 corners  5 spacing  6 shadows  7 icons
 *   8 motion  9 contrast checks  then presets and --ms-* names
 *
 * Read values cite src/components/CustomStyles.astro (CustomStyles),
 * src/assets/styles/tailwind.css (tw.css), astro.config.ts, or component files.
 */

// SKIN of website //

export type Kind = 'defined' | 'read' | 'custom' | 'derived' | 'fixed' | 'todo';

export interface Val<T> {
  value: T;
  kind: Kind;
  note?: string;
}

const v = <T>(value: T, kind: Kind, note?: string): Val<T> => ({ value, kind, note });

/* ══════════════════════════════════════════════════════════════════════
 * 1. PICKS — the 7 team picks (+ motion). An existing site reads these.
 * ══════════════════════════════════════════════════════════════════════ */
const picks = {
  websiteType: v('Local Service — Roofing & Roof Inspections', 'defined', 'Sets pages only. Does not change the look.'),
  logo: v('~/assets/images/logo.webp', 'read', 'src/components/Logo.astro'),

  primary: v(
    '#EDD974',
    'read',
    'CustomStyles.astro --aw-color-accent, line 25. Gold/Yellow — primary CTAs, card borders, accents.'
  ),
  secondary: v(
    '#000000',
    'read',
    'CustomStyles.astro --aw-color-bg-section-dark, line 34. Black — navbar, footer, dark bands, secondary buttons.'
  ),
  tertiary: v(
    '#222222',
    'read',
    'CustomStyles.astro --aw-color-text-heading / --aw-color-bg-card-dark, lines 28 & 35. Charcoal — headings, dark cards.'
  ),

  headingFont: v('DM Sans', 'read', 'astro.config.ts fonts[0], line 56'),
  bodyFont: v('Manrope', 'read', 'astro.config.ts fonts[1], line 65'),
  buttonFont: v('Manrope', 'read', 'tw.css @utility btn (font-sans font-semibold), line 382'),

  radius: v(
    '0px',
    'read',
    'CustomStyles.astro --aw-radius / --aw-radius-full, lines 176-177. Sharp corners sitewide (Sharp preset).'
  ),
  spacing: v(
    'Medium',
    'defined',
    '32px mobile → 80px desktop section rhythm (WidgetWrapper.astro py-8 md:py-16 lg:py-20).'
  ),
  shadow: v('None', 'read', 'CustomStyles.astro --aw-shadow-card: none, line 171.'),

  /** None | Subtle | Lively. Saved as numbers (presets.motion). */
  motion: v('Subtle', 'read', 'tw.css btn transition-duration 200ms + Intersect fade reveal.'),
} as const;

export const themeV3 = {
  meta: {
    doc: 'Website Builder Design Variables v3',
    site: 'r-and-c-roofing',
    mode: 'existing-site',
    readFrom: [
      'src/components/CustomStyles.astro',
      'src/assets/styles/tailwind.css',
      'astro.config.ts',
      'src/components/ui/WidgetWrapper.astro',
      'src/components/ui/Headline.astro',
      'src/components/ui/CardWrapper.astro',
      'src/components/widgets/Hero2.astro',
    ],
  },

  picks,

  /* ══════════════════════════════════════════════════════════════════════
   * 2. COLOURS
   *    Shades: 100 = 85% white, 200 = 60%, 300 = 30%, 400 = picked colour,
   *    500 = 15% black, 600 = 30% black, 700 = 45% black.
   * ══════════════════════════════════════════════════════════════════════ */
  colors: {
    primary: {
      100: '#FCF9EA',
      200: '#F8F0C7',
      300: '#F2E49E',
      400: picks.primary.value,
      500: '#D4BC57', // read: CustomStyles.astro --aw-color-accent-hover
      600: '#A69851',
      700: '#827740',
    },
    secondary: {
      100: '#D9D9D9',
      200: '#999999',
      300: '#4D4D4D',
      400: picks.secondary.value,
      500: '#000000',
      600: '#000000',
      700: '#000000',
    },
    tertiary: {
      100: '#DEDEDE',
      200: '#A7A7A7',
      300: '#646464',
      400: picks.tertiary.value,
      500: '#1D1D1D',
      600: '#181818',
      700: '#131313',
    },

    /** Fixed greys and error colour, same on every site. */
    grey: {
      100: '#F5F5F5', // alternate section background
      200: '#E5E5E5', // borders, dividers, image placeholders
      300: '#D4D4D4', // disabled buttons, muted text on dark
      400: '#A3A3A3', // form placeholder
      500: '#737373', // muted text
      600: '#404040', // borders on dark
      700: '#1F1F1F', // body text, dark backgrounds
    },
    error: '#DC2626',

    /* Text */
    heading: v('#222222', 'read', 'CustomStyles.astro --aw-color-text-heading, line 28 — Charcoal'),
    text: v('#444444', 'read', 'CustomStyles.astro --aw-color-text-default, line 29'),
    muted: v('#444444', 'read', 'CustomStyles.astro --aw-color-text-muted, line 30'),
    mutedOnDark: v('#D4D4D4', 'derived', 'Grey 300 (matches white/60–80 on black)'),
    onPrimary: v(
      '#000000',
      'read',
      'CustomStyles.astro --aw-color-btn-primary-text, line 66 — Black passes 4.5:1 on Gold #EDD974'
    ),
    onSecondary: v('#FFFFFF', 'read', 'CustomStyles.astro --aw-color-card-heading-dark, line 39'),

    /* Sections */
    sectionLight: v('#FAFAFA', 'read', 'CustomStyles.astro --aw-color-bg-section-grey, line 33'),
    sectionDark: v('#000000', 'read', 'CustomStyles.astro --aw-color-bg-section-dark, line 34 — Black'),

    /* Main button */
    button: {
      fill: v('#EDD974', 'read', 'CustomStyles.astro --aw-color-btn-primary-bg, line 65 — Gold'),
      hover: v('#D4BC57', 'read', 'CustomStyles.astro --aw-color-accent-hover, line 26'),
      pressed: v('#C9B863', 'derived', 'Darkened gold pressed stop'),
      focusRing: v('#EDD974', 'derived', 'Primary 400'),
      text: v('#000000', 'read', 'CustomStyles.astro --aw-color-btn-primary-text, line 66'),
    },
    /* Second button: outline in black on light surfaces */
    buttonSecondary: {
      borderAndText: v('#000000', 'read', 'CustomStyles.astro --aw-color-btn-secondary-text / border, lines 73-74'),
      hoverFill: v('#000000', 'read', 'CustomStyles.astro --aw-color-btn-secondary-bg-hover, line 75'),
      hoverText: v('#FFFFFF', 'read', 'CustomStyles.astro --aw-color-btn-secondary-text-hover, line 76'),
      pressedFill: v('#222222', 'derived'),
    },
    buttonDisabled: {
      fill: v('#D4D4D4', 'fixed', 'Grey 300'),
      text: v('#737373', 'fixed', 'Grey 500'),
    },

    /* Links. Body copy and light-card links use Charcoal #222222 so they stay readable on white/grey. */
    link: v(
      '#222222',
      'read',
      'BlogArticleBody.astro line 482 & CustomStyles.astro --aw-color-card-link-light, line 45'
    ),
    linkHover: v('#000000', 'derived'),
    linkUnderline: v('always', 'read', 'BlogArticleBody.astro line 483 — underlined body links'),

    /* Borders */
    border: v(
      '#E5E5E5',
      'derived',
      'Matches CustomStyles.astro --aw-color-card-border-outlined rgb(0 0 0 / 12%) on white'
    ),
    borderSelected: v('#222222', 'derived', 'Charcoal focus border on light surfaces'),

    /* CTA band — flat warm gold #F5ECBD (CTABanner.astro bg-cta) */
    gradient: {
      from: v('#F5ECBD', 'read', 'CustomStyles.astro --aw-color-bg-cta, line 37'),
      to: v('#F5ECBD', 'read', 'CustomStyles.astro --aw-color-bg-cta, line 37 — flat fill'),
      direction: v('none', 'read'),
    },
  },

  /* ══════════════════════════════════════════════════════════════════════
   * 3. FONTS
   * ══════════════════════════════════════════════════════════════════════ */
  fonts: {
    heading: v('DM Sans', 'read', 'astro.config.ts, line 56'),
    body: v('Manrope', 'read', 'astro.config.ts, line 65'),
    button: v('Manrope', 'read', 'tw.css @utility btn (font-sans), line 382'),
    fallbacks: v('sans-serif, then system font', 'fixed'),

    weights: {
      h1toH3: v(400, 'read', 'DM Sans Regular 400 (Hero2.astro, Headline.astro, tw.css font-heading)'),
      h4toH6: v(500, 'read', 'Manrope Medium 500 (InfoCard.astro, ReviewCard.astro, Timeline.astro)'),
      body: v(400, 'fixed'),
      boldAndButton: v(600, 'read', 'tw.css @utility btn font-semibold 600'),
    },

    /** px. Read directly from Hero2.astro, Headline.astro, InfoCard.astro, Layout.astro, tw.css. */
    sizes: {
      body: size(17, 16, 'read', 'Layout.astro body text-[16px] md:text-[17px]'),
      h1: size(56, 42, 'read', 'Hero2.astro / Hero.astro text-[42px] md:text-[56px]'),
      h2: size(40, 26, 'read', 'Headline.astro / CTABanner.astro text-[26px] md:text-[40px]'),
      h3: size(24, 20, 'read', 'HeroSubtitle.astro text-[20px] md:text-[24px]'),
      h4: size(18, 16, 'read', 'InfoCard.astro / ReviewCard.astro text-[16px] md:text-[18px]'),
      h5: size(17, 16, 'derived', 'Same as body'),
      h6: size(17, 16, 'derived', 'Same as body'),
      small: size(14, 13, 'read', 'CTANote.astro / ReviewCard.astro text-[13px] md:text-[14px]'),
      button: size(15, 15, 'read', 'tw.css @utility btn text-[15px]'),
    },

    lineHeightAndSpacing: {
      h1h2: { lineHeight: 1.05, letterSpacing: '-0.05em' }, // leading-[105%] tracking-tighter
      h3h4: { lineHeight: 1.3, letterSpacing: '0' }, // leading-[130%]
      h5h6: { lineHeight: 1.3, letterSpacing: '0' },
      body: { lineHeight: 1.6, letterSpacing: '0' }, // leading-[160%]
      small: { lineHeight: 1.6, letterSpacing: '0' },
      button: { lineHeight: 1.375, letterSpacing: '0' }, // leading-snug
      allCapsLabel: { lineHeight: 1.4, letterSpacing: '0.05em' }, // tracking-wider leading-[140%]
    },
  },

  /* ══════════════════════════════════════════════════════════════════════
   * 4. CORNERS AND BORDERS
   * ══════════════════════════════════════════════════════════════════════ */
  corners: {
    radius: v('0px', 'read', 'CustomStyles.astro --aw-radius: 0px, line 176'),
    buttonRadius: v('0px', 'read', 'CustomStyles.astro --aw-radius: 0px, line 176'),
    borderWidth: v('1px', 'fixed'),
    iconLineThickness: v(1.5, 'derived'),
    smallItems: v('0px — sharp corners sitewide (--aw-radius-full: 0px)', 'read'),
    boxInBox: v('0px', 'derived'),
  },

  /* ══════════════════════════════════════════════════════════════════════
   * 5. SPACING AND LAYOUT
   * ══════════════════════════════════════════════════════════════════════ */
  spacing: {
    sectionSpace: {
      desktop: v(80, 'read', 'WidgetWrapper.astro lg:py-20 (80px)'),
      mobile: v(32, 'read', 'WidgetWrapper.astro py-8 (32px)'),
      fluid: v(fluid(32, 80), 'derived', 'Slides between 375px and 1280px'),
    },
    cardGap: v(24, 'read', 'blog/index.astro md:gap-6 (24px)'),
    pageWidth: v(1400, 'read', 'WidgetWrapper.astro / Hero2.astro / Header.astro max-w-[1400px]'),

    steps: [4, 8, 12, 16, 24, 32, 48, 64, 96, 128],
    sideSpace: { phone: 16, tablet: 24, desktop: 24 }, // px-4 md:px-6
    headingToContent: { phone: 30, tablet: 30, desktop: 30 }, // Headline.astro mb-[30px]
    paragraphGap: 16,
    cardPadding: { phone: 16, tablet: 20, desktop: 20 }, // CardWrapper.astro size="md" p-4 md:p-5
    buttonPadding: { topBottom: 12, sides: 24 }, // tw.css @utility btn py-3 px-6
    sectionWidths: ['full', 'page', 'narrow (max 768px)'],
    alignment: 'left; centred only in hero stats or explicit intros; left-aligned in Headline & CTABanner',
    screensChecked: [375, 768, 1024, 1280],
  },

  /* ══════════════════════════════════════════════════════════════════════
   * 6. SHADOWS
   * ══════════════════════════════════════════════════════════════════════ */
  shadows: {
    colour: v('#000000', 'read', 'Black / neutral shadow tint'),
    card: v('none', 'read', 'CustomStyles.astro --aw-shadow-card: none, line 171'),
    hover: v('none', 'read', 'No hover lift shadow'),
    /** Dark sections: gold accent border on charcoal card. */
    darkCard: {
      border: v('1px solid rgb(237 217 116 / 60%)', 'read', 'CustomStyles.astro --aw-color-card-border-dark, line 47'),
      borderHover: v('#EDD974', 'derived', 'Primary 400'),
    },
    styleIfNotPicked: v('None', 'read'),
  },

  /* ══════════════════════════════════════════════════════════════════════
   * 7. ICONS
   * ══════════════════════════════════════════════════════════════════════ */
  icons: {
    set: v('tabler', 'read', 'package.json @iconify-json/tabler'),
    style: v('outline', 'derived'),
    lineThickness: v(1.5, 'derived'),
    sizes: { inText: 16, buttonsAndMenus: 20, standalone: 20, featureBig: 40 },
    colour: 'Gold #EDD974 on dark / icon boxes; heading colour in text',
  },

  /* ══════════════════════════════════════════════════════════════════════
   * 8. MOTION
   * ══════════════════════════════════════════════════════════════════════ */
  motion: {
    duration: {
      base: v(200, 'read', 'tw.css btn / btn-link transition duration-200'),
      fast: v(150, 'read', 'Footer.astro / BlogArticleBody.astro transition 150ms'),
      slow: v(400, 'derived', 'Image zoom'),
      press: v(80, 'derived', 'Active press'),
    },
    easing: v('cubic-bezier(0.22, 1, 0.36, 1)', 'fixed'),
    properties: v(['background-color', 'color', 'border-color', 'box-shadow', 'transform', 'opacity'], 'fixed'),

    button: {
      hoverLift: v('0px', 'read', 'tw.css btn has no translateY hover lift'),
      hoverColour: v('colors.button.hover', 'read'),
      pressedLift: v('0px', 'derived'),
      pressedColour: v('colors.button.pressed', 'derived'),
      focusRing: v('0 0 0 3px #EDD974', 'derived'),
      secondaryHover: v('#000000', 'read'),
    },

    card: {
      hoverLift: v('0px', 'read', 'card-link underline only — no lift or bounce'),
      hoverShadow: v('shadows.hover', 'read'),
      hoverBorder: v('Primary 400 on dark cards', 'derived'),
      imageZoom: v(1, 'derived'),
      imageZoomDuration: v(400, 'derived'),
      onDark: v('no shadow; border rgb(237 217 116 / 60%)', 'read'),
    },

    link: {
      colourDuration: v(150, 'read'),
      arrowNudge: v('0px', 'derived'),
    },

    reveal: {
      distance: v('32px', 'read', 'tw.css fadeInUp translateY(2rem)'),
      duration: v(1000, 'read', 'tw.css --animate-fade: fadeInUp 1s both'),
      stagger: v(100, 'derived'),
      trigger: v('25% visible, once', 'fixed'),
      desktopOnly: v(true, 'fixed'),
    },

    rules: {
      reducedMotion: v('Turn off lift, zoom and reveal. Keep colour and border fades.', 'fixed'),
      hoverDevicesOnly: v('Wrap hover lift and zoom in @media (hover: hover)', 'fixed'),
    },
  },

  /* ══════════════════════════════════════════════════════════════════════
   * 9. CONTRAST CHECKS — measured from the colours above (WCAG ratio).
   * ══════════════════════════════════════════════════════════════════════ */
  checks: [
    check('Primary button text: black on Gold #EDD974', '#000000', '#EDD974', 4.5),
    check('Primary button hover: black on #D4BC57', '#000000', '#D4BC57', 4.5),
    check('Secondary button hover: white on Black #000000', '#FFFFFF', '#000000', 4.5),
    check('CTA band text: black on #F5ECBD', '#000000', '#F5ECBD', 4.5),
    check('Link on white: Charcoal #222222 on #FFFFFF', '#222222', '#FFFFFF', 4.5),
    check('Link on light section: Charcoal #222222 on #FAFAFA', '#222222', '#FAFAFA', 4.5),
    check('Body text (#444444) on white', '#444444', '#FFFFFF', 4.5),
    check('Heading (#222222) on white', '#222222', '#FFFFFF', 4.5),
    check('Accent (#EDD974) on dark card (#222222)', '#EDD974', '#222222', 4.5),
    check('Muted on dark band: Grey 300 on Black', '#D4D4D4', '#000000', 4.5),
  ],

  outOfScope: [
    'Dark-mode navy page palette (#082244) and motif opacities kept in src/brand.ts for existing site components.',
    'Legacy slate primary/secondary (--aw-color-primary #4F5E65, --aw-color-secondary #A2AFB5) kept in src/brand.ts.',
  ],
} as const;

export type ThemeV3 = typeof themeV3;

/* ══════════════════════════════════════════════════════════════════════
 * PRESETS — what each pick option saves.
 * ══════════════════════════════════════════════════════════════════════ */
export const presets = {
  corners: { Sharp: '0px', Slight: '6px', Rounded: '12px', 'Very rounded': '20px' },

  spacing: {
    Compact: { sectionDesktop: 64, sectionMobile: 40, cardGap: 16 },
    Medium: { sectionDesktop: 96, sectionMobile: 56, cardGap: 24 },
    Airy: { sectionDesktop: 128, sectionMobile: 72, cardGap: 32 },
  },

  shadows: {
    None: { card: '1px border, no shadow', hover: 'border turns Primary 300' },
    Soft: {
      card: '0 1px 2px rgb(0 0 0 / 6%), 0 4px 12px rgb(0 0 0 / 8%)',
      hover: '0 8px 20px rgb(0 0 0 / 10%)',
    },
    Strong: {
      card: '0 2px 6px rgb(0 0 0 / 12%), 0 12px 28px rgb(0 0 0 / 16%)',
      hover: '0 16px 36px rgb(0 0 0 / 18%)',
    },
  },

  motion: {
    None: { base: 0, buttonLift: '0px', cardLift: '0px', imageZoom: 1, revealDistance: '0px', revealDuration: 0 },
    Subtle: {
      base: 200,
      buttonLift: '-1px',
      cardLift: '-4px',
      imageZoom: 1.03,
      revealDistance: '16px',
      revealDuration: 600,
    },
    Lively: {
      base: 300,
      buttonLift: '-2px',
      cardLift: '-8px',
      imageZoom: 1.06,
      revealDistance: '32px',
      revealDuration: 800,
    },
  },

  fontScale: {
    desktop: { body: 16, h6: 16, h5: 20, h4: 25, h3: 31, h2: 39, h1: 49, small: 14 },
    mobile: { body: 16, h6: 16, h5: 19, h4: 23, h3: 28, h2: 33, h1: 40, small: 14 },
  },

  iconSets: {
    '0-4px': { first: 'Material Symbols Sharp', backup: 'Tabler' },
    '5-12px': { first: 'Tabler', backup: 'Lucide' },
    '13px+': { first: 'Phosphor', backup: 'Heroicons' },
  },
} as const;

/* ══════════════════════════════════════════════════════════════════════
 * --ms-* NAMES — consumed by @massic/sections. Built from the theme above.
 * ══════════════════════════════════════════════════════════════════════ */
const SHADES = [100, 200, 300, 400, 500, 600, 700] as const;
const scaleVars = (name: string, s: Record<number, string>) =>
  Object.fromEntries(SHADES.map((n) => [`--ms-${name}-${n}`, s[n]]));
const t = themeV3;

export const msVariables: Record<string, string> = {
  ...scaleVars('primary', t.colors.primary),
  ...scaleVars('secondary', t.colors.secondary),
  ...scaleVars('tertiary', t.colors.tertiary),
  ...scaleVars('grey', t.colors.grey),
  '--ms-error': t.colors.error,

  '--ms-surface': '#FFFFFF',
  '--ms-card': '#FFFFFF',
  '--ms-heading': t.colors.heading.value,
  '--ms-text': t.colors.text.value,
  '--ms-text-muted': t.colors.muted.value,
  '--ms-action': t.colors.button.fill.value,
  '--ms-action-text': t.colors.button.text.value,
  '--ms-action-hover': t.colors.button.hover.value,
  '--ms-action-text-hover': t.colors.button.text.value,
  '--ms-action-pressed': t.colors.button.pressed.value,
  '--ms-action-border': t.colors.button.fill.value,
  '--ms-action-secondary': 'transparent',
  '--ms-action-secondary-text': t.colors.buttonSecondary.borderAndText.value,
  '--ms-action-secondary-border': t.colors.buttonSecondary.borderAndText.value,
  '--ms-action-secondary-hover': t.colors.buttonSecondary.hoverFill.value,
  '--ms-action-secondary-text-hover': t.colors.buttonSecondary.hoverText.value,
  '--ms-action-secondary-pressed': t.colors.buttonSecondary.pressedFill.value,
  '--ms-focus': t.colors.button.focusRing.value,
  '--ms-subtle': t.colors.sectionLight.value,
  '--ms-dark': t.colors.sectionDark.value,
  '--ms-link': t.colors.link.value,
  '--ms-link-hover': t.colors.linkHover.value,
  '--ms-border': t.colors.border.value,

  '--ms-cta-surface': t.colors.gradient.from.value,
  '--ms-cta-heading': '#000000',
  '--ms-cta-text': 'rgba(0, 0, 0, 0.7)',
  '--ms-cta-muted': 'rgba(0, 0, 0, 0.7)',
  '--ms-cta-action': '#000000',
  '--ms-cta-action-text': '#FFFFFF',
  '--ms-cta-action-hover': '#18181B',
  '--ms-cta-action-text-hover': '#FFFFFF',

  '--ms-heading-font': 'var(--font-dm-sans)',
  '--ms-heading-weight': String(t.fonts.weights.h1toH3.value),
  '--ms-heading-leading': String(t.fonts.lineHeightAndSpacing.h1h2.lineHeight),
  '--ms-heading-tracking': t.fonts.lineHeightAndSpacing.h1h2.letterSpacing,
  '--ms-body-font': 'var(--font-manrope)',
  '--ms-body-leading': String(t.fonts.lineHeightAndSpacing.body.lineHeight),
  '--ms-cta-font': 'var(--font-manrope)',
  '--ms-button-size': `${t.fonts.sizes.button.desktop.value}px`,
  '--ms-button-weight': String(t.fonts.weights.boldAndButton.value),
  '--ms-button-tracking': t.fonts.lineHeightAndSpacing.button.letterSpacing,
  '--ms-button-transform': 'none',
  '--ms-button-leading': String(t.fonts.lineHeightAndSpacing.button.lineHeight),
  '--ms-button-padding': `${t.spacing.buttonPadding.topBottom}px ${t.spacing.buttonPadding.sides}px`,
  '--ms-h1': t.fonts.sizes.h1.fluid,
  '--ms-h2': t.fonts.sizes.h2.fluid,
  '--ms-h3': t.fonts.sizes.h3.fluid,
  '--ms-h4': t.fonts.sizes.h4.fluid,
  '--ms-h5': t.fonts.sizes.h5.fluid,
  '--ms-h6': t.fonts.sizes.h6.fluid,
  '--ms-body-size': `${t.fonts.sizes.body.desktop.value}px`,
  '--ms-small-size': `${t.fonts.sizes.small.desktop.value}px`,

  '--ms-radius': t.corners.radius.value,
  '--ms-button-radius': t.corners.buttonRadius.value,
  '--ms-border-width': t.corners.borderWidth.value,
  '--ms-section-space': t.spacing.sectionSpace.fluid.value,
  '--ms-section-gap': `${t.spacing.headingToContent.desktop}px`,
  '--ms-card-gap': `${t.spacing.cardGap.value}px`,
  '--ms-card-padding': `${t.spacing.cardPadding.desktop}px`,
  '--ms-side-space': `${t.spacing.sideSpace.desktop}px`,
  '--ms-width': `${t.spacing.pageWidth.value}px`,
  '--ms-shadow': t.shadows.card.value,
  '--ms-shadow-hover': t.shadows.hover.value,

  '--ms-duration-fast': `${t.motion.duration.fast.value}ms`,
  '--ms-duration-base': `${t.motion.duration.base.value}ms`,
  '--ms-duration-slow': `${t.motion.duration.slow.value}ms`,
  '--ms-duration-press': `${t.motion.duration.press.value}ms`,
  '--ms-ease': t.motion.easing.value,
  '--ms-lift-button': t.motion.button.hoverLift.value,
  '--ms-lift-card': t.motion.card.hoverLift.value,
  '--ms-zoom-image': String(t.motion.card.imageZoom.value),
  '--ms-reveal-distance': t.motion.reveal.distance.value,
  '--ms-reveal-duration': `${t.motion.reveal.duration.value}ms`,
  '--ms-reveal-stagger': `${t.motion.reveal.stagger.value}ms`,
};

/* ══════════════════════════════════════════════════════════════════════
 * Helpers (pure, used only to keep the values above consistent)
 * ══════════════════════════════════════════════════════════════════════ */

/** Font size: desktop px, mobile px, plus the fluid CSS clamp between 375px and 1280px. */
function size(desktop: number, mobile: number, kind: Kind, note?: string) {
  return {
    desktop: v(desktop, kind, note),
    mobile: v(mobile, kind),
    fluid: fluid(mobile, desktop),
  };
}

/** CSS clamp that slides smoothly from `min` at 375px to `max` at 1280px. */
function fluid(min: number, max: number): string {
  const slope = (max - min) / (1280 - 375);
  const base = min - slope * 375;
  const r = (n: number) => Math.round(n * 100) / 100;
  return `clamp(${min}px, ${r(base)}px + ${r(slope * 100)}vw, ${max}px)`;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two hex colours, and whether it meets `min`. */
function check(label: string, a: string, b: string, min: number, decides?: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  const ratio = Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
  return { label, ratio, min, pass: ratio >= min, decides };
}
