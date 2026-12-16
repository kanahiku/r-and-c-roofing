import { MenuIcon } from '@sanity/icons';
import { defineField, defineType } from 'sanity';

export const siteNavigation = defineType({
  name: 'siteNavigation',
  title: 'Header & Footer',
  type: 'document',
  icon: MenuIcon,
  // Prevent creating multiple navigation documents
  __experimental_actions: ['update', 'publish'],
  groups: [
    { name: 'header', title: 'Header (menu)', default: true },
    { name: 'footer', title: 'Footer' },
  ],
  fields: [
    defineField({
      name: 'links',
      title: 'Navigation Links',
      description: 'Top-level nav items. Each can have sub-links for dropdown menus.',
      type: 'array',
      group: 'header',
      of: [{ type: 'navLink' }],
    }),
    defineField({
      name: 'phone',
      title: 'Header phone',
      description: 'Phone number shown in the header.',
      type: 'object',
      group: 'header',
      fields: [
        defineField({ name: 'text', title: 'Display number', type: 'string' }),
        defineField({ name: 'href', title: 'tel: URL', type: 'string' }),
      ],
    }),
    defineField({
      name: 'actions',
      title: 'CTA Buttons (optional)',
      description: 'Buttons shown in the nav bar (e.g. "Get a Quote").',
      type: 'array',
      group: 'header',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'text', title: 'Button Label', type: 'string' }),
            defineField({ name: 'href', title: 'URL', type: 'string' }),
            defineField({
              name: 'variant',
              title: 'Style',
              type: 'string',
              options: { list: ['primary', 'secondary', 'ghost-light', 'ghost-dark'] },
              initialValue: 'primary',
            }),
          ],
          preview: { select: { title: 'text' } },
        },
      ],
    }),
    defineField({
      name: 'columns',
      title: 'Link Columns',
      description: 'Each column has a heading and a list of links.',
      type: 'array',
      group: 'footer',
      of: [{ type: 'footerColumn' }],
    }),
    defineField({
      name: 'secondaryLinks',
      title: 'Bottom Links (Privacy Policy, Terms, Accessibility)',
      type: 'array',
      group: 'footer',
      of: [{ type: 'footerLink' }],
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social Media Links',
      type: 'array',
      group: 'footer',
      of: [{ type: 'socialLink' }],
    }),
    defineField({
      name: 'footNote',
      title: 'Footer Note (copyright)',
      type: 'string',
      group: 'footer',
      description: 'e.g. © 2026 R&C Roofing. All rights reserved.',
    }),
  ],
  preview: {
    prepare() {
      return { title: 'Header & Footer', subtitle: 'Shown on every page' };
    },
  },
});
