import { defineField, defineType } from 'sanity';

/** One SEO panel for every page (Yoast replacement): title, description, canonical, noindex, share image/text, schema. */
export const seo = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  fieldsets: [
    { name: 'social', title: 'Social sharing (Open Graph / Twitter)', options: { collapsible: true, collapsed: true } },
    { name: 'schema', title: 'Structured data (JSON-LD)', options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Page title',
      type: 'string',
      description: 'Shown in Google and the browser tab. Aim for 50-60 characters.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'description',
      title: 'Meta description',
      type: 'text',
      rows: 3,
      description: 'Shown under the title in Google. Aim for 120-160 characters.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'canonical',
      title: 'Canonical URL',
      type: 'url',
      description: 'Leave empty to use this page\u2019s own URL. Only set it if another URL is the main version.',
    }),
    defineField({
      name: 'noIndex',
      title: 'Hide from search engines (noindex)',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'ogTitle',
      title: 'Share title',
      type: 'string',
      fieldset: 'social',
      description: 'Falls back to the page title.',
    }),
    defineField({
      name: 'ogDescription',
      title: 'Share description',
      type: 'text',
      rows: 2,
      fieldset: 'social',
      description: 'Falls back to the meta description.',
    }),
    defineField({
      name: 'ogImage',
      title: 'Share image',
      type: 'image',
      fieldset: 'social',
      description: 'Recommended 1200 x 630.',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text',
          type: 'string',
          validation: (r) =>
            r.custom((alt, ctx) =>
              (ctx.parent as { asset?: unknown } | undefined)?.asset && !alt?.trim()
                ? 'Alt text is required for images'
                : true
            ),
        }),
      ],
    }),
    defineField({
      name: 'schemaMode',
      title: 'Schema (JSON-LD)',
      type: 'string',
      fieldset: 'schema',
      initialValue: 'auto',
      options: {
        layout: 'radio',
        list: [
          { title: 'Use auto schema', value: 'auto' },
          { title: 'Replace auto schema with custom', value: 'replace' },
          { title: 'Add custom schema to auto schema', value: 'add' },
        ],
      },
    }),
    defineField({
      name: 'schemaOverride',
      title: 'Custom schema (JSON-LD)',
      type: 'text',
      rows: 10,
      fieldset: 'schema',
      description: 'Paste valid JSON-LD (one object or an array). Used only when the option above is not "auto".',
      hidden: ({ parent }) => !parent?.schemaMode || parent.schemaMode === 'auto',
      validation: (r) =>
        r.custom((value, ctx) => {
          const mode = (ctx.parent as { schemaMode?: string } | undefined)?.schemaMode;
          if (!mode || mode === 'auto') return true;
          if (!value?.trim()) return 'Paste the custom JSON-LD or switch back to auto schema';
          try {
            const parsed = JSON.parse(value);
            const nodes = Array.isArray(parsed) ? parsed : [parsed];
            return (
              nodes.every((n) => n && typeof n === 'object' && '@type' in n) || 'Every schema object needs an "@type"'
            );
          } catch {
            return 'Not valid JSON';
          }
        }),
    }),
  ],
});
