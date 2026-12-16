import { defineField, defineType } from 'sanity';

/** Business info used for LocalBusiness schema (and available to other site config). */
export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  __experimental_actions: ['update', 'publish'],
  fields: [
    defineField({ name: 'businessName', title: 'Business name', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'businessType',
      title: 'Schema business type',
      type: 'string',
      initialValue: 'RoofingContractor',
      description: 'e.g. RoofingContractor, LocalBusiness',
    }),
    defineField({ name: 'description', title: 'Business description', type: 'text', rows: 3 }),
    defineField({
      name: 'phone',
      title: 'Phone',
      type: 'string',
      description: 'e.g. +1-808-888-2524',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'email', title: 'Email', type: 'string' }),
    defineField({ name: 'priceRange', title: 'Price range', type: 'string', initialValue: '$$' }),
    defineField({
      name: 'address',
      title: 'Address',
      type: 'object',
      fields: [
        defineField({ name: 'street', title: 'Street', type: 'string' }),
        defineField({ name: 'city', title: 'City', type: 'string' }),
        defineField({ name: 'region', title: 'State / region', type: 'string' }),
        defineField({ name: 'postalCode', title: 'Postal code', type: 'string' }),
        defineField({ name: 'country', title: 'Country code', type: 'string', initialValue: 'US' }),
      ],
    }),
    defineField({
      name: 'hours',
      title: 'Opening hours',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'hoursRange',
          fields: [
            defineField({
              name: 'days',
              title: 'Days',
              type: 'array',
              of: [{ type: 'string' }],
              options: { list: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
            }),
            defineField({ name: 'opens', title: 'Opens (24h)', type: 'string', description: 'e.g. 08:00' }),
            defineField({ name: 'closes', title: 'Closes (24h)', type: 'string', description: 'e.g. 17:00' }),
          ],
          preview: {
            select: { title: 'days', subtitle: 'opens' },
            prepare: ({ title, subtitle }) => ({ title: (title ?? []).join(', '), subtitle }),
          },
        },
      ],
    }),
    defineField({ name: 'serviceArea', title: 'Service area', type: 'string', description: 'e.g. Oahu, Hawaii' }),
    defineField({
      name: 'logo',
      title: 'Logo',
      type: 'image',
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
    defineField({ name: 'geo', title: 'Map location', type: 'geopoint' }),
    defineField({ name: 'mapUrl', title: 'Google Maps URL', type: 'url' }),
    defineField({ name: 'socialLinks', title: 'Social profile URLs', type: 'array', of: [{ type: 'url' }] }),
    defineField({
      name: 'defaultOgImage',
      title: 'Default share image',
      type: 'image',
      description: 'Used when a page has no share image. 1200 x 630.',
      fields: [defineField({ name: 'alt', title: 'Alt text', type: 'string' })],
    }),
  ],
  preview: { prepare: () => ({ title: 'Site Settings' }) },
});
