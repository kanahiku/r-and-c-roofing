import { defineField, defineType } from 'sanity';
import { headingField, introField, linkedCard } from './sectionCommon';

export const iconPointsSection = defineType({
  name: 'iconPointsSection',
  title: 'Icon points',
  type: 'object',
  fields: [
    headingField,
    introField,
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      options: {
        list: [
          { title: 'Auto (3 or 5 = band, otherwise 2×2 grid)', value: 'auto' },
          { title: '2×2 text grid', value: 'grid' },
          { title: 'One-row band', value: 'band' },
        ],
        layout: 'radio',
      },
      initialValue: 'auto',
    }),
    defineField({
      name: 'items',
      title: 'Points',
      type: 'array',
      of: [{ type: 'infoCardItem' }],
      validation: (r) => r.min(2).max(5),
    }),
  ],
  preview: {
    select: { title: 'heading', n: 'items' },
    prepare({ title, n }) {
      const count = Array.isArray(n) ? n.length : 0;
      return { title: title || 'Icon points', subtitle: `${count} point${count === 1 ? '' : 's'}` };
    },
  },
});

export const timelineSection = defineType({
  name: 'timelineSection',
  title: 'Timeline / process',
  type: 'object',
  fields: [
    headingField,
    introField,
    defineField({
      name: 'steps',
      title: 'Steps',
      type: 'array',
      of: [{ type: 'timelineStep' }],
      validation: (r) => r.min(2),
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare({ title }) {
      return { title: title || 'Timeline', subtitle: 'Process steps' };
    },
  },
});

export const linkedCardsSection = defineType({
  name: 'linkedCardsSection',
  title: 'Linked cards / directory',
  type: 'object',
  fields: [
    headingField,
    introField,
    defineField({
      name: 'display',
      title: 'Display',
      type: 'string',
      description: 'Use directory rows when there are 5 items (never a 5-card grid).',
      options: {
        list: [
          { title: 'Card grid', value: 'cards' },
          { title: 'Directory rows', value: 'directory' },
        ],
        layout: 'radio',
      },
      initialValue: 'cards',
    }),
    defineField({
      name: 'items',
      title: 'Items',
      type: 'array',
      of: [{ type: 'linkedCard' }],
      validation: (r) => r.min(2),
    }),
  ],
  preview: {
    select: { title: 'heading', display: 'display' },
    prepare({ title, display }) {
      return { title: title || 'Linked items', subtitle: display === 'directory' ? 'Directory rows' : 'Card grid' };
    },
  },
});

export const infoCardsSection = defineType({
  name: 'infoCardsSection',
  title: 'Info cards',
  type: 'object',
  fields: [
    headingField,
    introField,
    defineField({
      name: 'items',
      title: 'Cards',
      type: 'array',
      of: [{ type: 'infoCardItem' }],
      validation: (r) => r.min(2).max(6),
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare({ title }) {
      return { title: title || 'Info cards', subtitle: 'Icon + heading + description' };
    },
  },
});

export const editorialSection = defineType({
  name: 'editorialSection',
  title: 'Editorial (full width)',
  type: 'object',
  fields: [
    headingField,
    defineField({
      name: 'paragraphs',
      title: 'Paragraphs',
      type: 'array',
      of: [{ type: 'text' }],
      validation: (r) => r.min(1),
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare({ title }) {
      return { title: title || 'Editorial', subtitle: 'Full-width narrative' };
    },
  },
});

export const comparisonRow = defineType({
  name: 'comparisonRow',
  title: 'Comparison row',
  type: 'object',
  fields: [
    defineField({ name: 'feature', title: 'Row label', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'cell1', title: 'Column 1', type: 'text', rows: 3, validation: (r) => r.required() }),
    defineField({ name: 'cell2', title: 'Column 2', type: 'text', rows: 3, validation: (r) => r.required() }),
    defineField({
      name: 'cell3',
      title: 'Column 3',
      type: 'text',
      rows: 3,
      description: 'Only used when a third column header is set (4-column matrix).',
    }),
  ],
  preview: { select: { title: 'feature' } },
});

export const comparisonTableSection = defineType({
  name: 'comparisonTableSection',
  title: 'Comparison table',
  type: 'object',
  fields: [
    headingField,
    introField,
    defineField({
      name: 'featureLabel',
      title: 'First column header',
      type: 'string',
      initialValue: 'Material Comparison',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'column1',
      title: 'Column 2 header',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'column2',
      title: 'Column 3 header',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'column3',
      title: 'Column 4 header',
      type: 'string',
      description: 'Leave empty for a 3-column table. Fill in for a 4-column matrix (e.g. the materials hub).',
    }),
    defineField({
      name: 'rows',
      title: 'Rows',
      type: 'array',
      of: [{ type: 'comparisonRow' }],
      description:
        'On the Roofing Materials hub, these rows are replaced by the global Roofing materials catalog. Edit the catalog instead.',
      validation: (r) => r.min(1),
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare({ title }) {
      return { title: title || 'Comparison table', subtitle: 'Comparison table' };
    },
  },
});
