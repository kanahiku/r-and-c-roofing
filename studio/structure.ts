import { ClipboardIcon, CogIcon, CommentIcon, ComposeIcon, EnvelopeIcon, FolderIcon, MenuIcon } from '@sanity/icons';
import type { StructureBuilder } from 'sanity/structure';

// Singletons: document types that have exactly one instance.
// The Studio sidebar skips the list view and opens the document directly.
const SINGLETONS: Record<string, string> = {
  siteNavigation: 'singleton-navigation',
  siteFooter: 'singleton-footer',
  siteSettings: 'singleton-site-settings',
  homePage: 'singleton-home',
  contactPage: 'singleton-contact',
  reviewsPage: 'singleton-reviews',
  serviceAreasPage: 'singleton-service-areas',
  roofingMaterials: 'singleton-roofing-materials',
};

export const structure = (S: StructureBuilder) =>
  S.list()
    .title('Content')
    .items([
      // ── 1. Global (Header & Footer) ────────────────────────────────────────
      S.listItem()
        .title('Header & Footer')
        .icon(MenuIcon)
        .child(
          S.list()
            .title('Header & Footer')
            .items([
              S.listItem()
                .title('Header')
                .icon(MenuIcon)
                .child(S.document().schemaType('siteNavigation').documentId(SINGLETONS.siteNavigation).title('Header')),
              S.listItem()
                .title('Footer')
                .icon(MenuIcon)
                .child(S.document().schemaType('siteFooter').documentId(SINGLETONS.siteFooter).title('Footer')),
            ])
        ),

      S.listItem()
        .title('Site Settings')
        .icon(CogIcon)
        .child(S.document().schemaType('siteSettings').documentId(SINGLETONS.siteSettings).title('Site Settings')),

      S.divider(),

      // ── 2. Pages ───────────────────────────────────────────────────────────
      S.listItem()
        .title('Pages')
        .icon(FolderIcon)
        .child(
          S.list()
            .title('Pages')
            .items([
              S.listItem()
                .title('Home')
                .child(S.document().schemaType('homePage').documentId(SINGLETONS.homePage).title('Home Page')),
              S.listItem()
                .title('Contact')
                .child(S.document().schemaType('contactPage').documentId(SINGLETONS.contactPage).title('Contact Page')),
              S.listItem()
                .title('Reviews')
                .child(S.document().schemaType('reviewsPage').documentId(SINGLETONS.reviewsPage).title('Reviews Page')),
              S.listItem()
                .title('Service Areas')
                .child(
                  S.document()
                    .schemaType('serviceAreasPage')
                    .documentId(SINGLETONS.serviceAreasPage)
                    .title('Service Areas Page')
                ),
              S.listItem()
                .title('Services')
                .child(
                  S.documentTypeList('servicePage')
                    .title('Service pages')
                    .filter(
                      '_type == "servicePage" && slug.current match "services*" && !(slug.current match "services/roofing-materials*")'
                    )
                ),
              S.listItem()
                .title('Materials')
                .child(
                  S.documentTypeList('servicePage')
                    .title('Material pages')
                    .filter('_type == "servicePage" && slug.current match "services/roofing-materials*"')
                ),
              S.listItem()
                .title('Claims')
                .child(
                  S.documentTypeList('servicePage')
                    .title('Claim pages')
                    .filter('_type == "servicePage" && slug.current match "claims*"')
                ),
              S.listItem()
                .title('About')
                .child(
                  S.documentTypeList('servicePage')
                    .title('About pages')
                    .filter('_type == "servicePage" && slug.current match "about*"')
                ),
              S.listItem()
                .title('Who we serve')
                .child(
                  S.documentTypeList('servicePage')
                    .title('Who we serve pages')
                    .filter('_type == "servicePage" && slug.current match "who-we-serve*"')
                ),
              S.listItem()
                .title('Roof inspections')
                .child(
                  S.documentTypeList('servicePage')
                    .title('Roof inspection pages')
                    .filter('_type == "servicePage" && slug.current match "roof-inspections*"')
                ),
              S.listItem()
                .title('Common problems')
                .child(
                  S.documentTypeList('servicePage')
                    .title('Common problem pages')
                    .filter('_type == "servicePage" && slug.current match "roof-problems*"')
                ),
              S.documentTypeListItem('sitePage').title('Massic Pages'),

              // --- PROJECT-SPECIFIC PAGES (add below) ---
            ])
        ),

      S.divider(),

      // ── 3. Blog ────────────────────────────────────────────────────────────
      S.listItem()
        .title('Blog')
        .icon(ComposeIcon)
        .schemaType('blogPost')
        .child(
          S.documentTypeList('blogPost')
            .title('Blog posts')
            .defaultOrdering([{ field: 'publishDate', direction: 'desc' }])
        ),

      // ── 4. Leads & Forms ───────────────────────────────────────────────────
      S.listItem()
        .title('Leads & Forms')
        .icon(EnvelopeIcon)
        .child(
          S.list()
            .title('Leads & Forms')
            .items([
              S.documentTypeListItem('lead')
                .title('Leads')
                .icon(EnvelopeIcon)
                .child(
                  S.documentTypeList('lead')
                    .title('Leads')
                    .defaultOrdering([{ field: 'submittedAt', direction: 'desc' }])
                ),
              S.documentTypeListItem('formConfig').title('Forms').icon(ClipboardIcon),
            ])
        ),

      S.divider(),

      // ── 5. Shared & Project-Specific Collections ───────────────────────────
      S.listItem()
        .title('Testimonials')
        .icon(CommentIcon)
        .schemaType('testimonial')
        .child(
          S.documentTypeList('testimonial')
            .title('Testimonials')
            .defaultOrdering([
              { field: 'order', direction: 'asc' },
              { field: 'name', direction: 'asc' },
            ])
        ),

      // --- PROJECT-SPECIFIC COLLECTIONS (add below) ---
      S.listItem()
        .title('Roofing Materials')
        .child(
          S.document().schemaType('roofingMaterials').documentId(SINGLETONS.roofingMaterials).title('Roofing Materials')
        ),
    ]);

// Tell Sanity which document types are singletons so they don't appear
// in the default "new document" picker or as filterable lists.
export const singletonTypes = new Set(Object.keys(SINGLETONS));
