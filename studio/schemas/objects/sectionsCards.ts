import { defineField, defineType } from 'sanity';
import { headingField, introField } from './sectionCommon';

export const bulletCardItem = defineType({
  name: 'bulletCardItem',
  title: 'Bullet card',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'items',
      title: 'Bullets',
      type: 'array',
      of: [{ type: 'string' }],
      validation: (r) => r.min(1),
    }),
  ],
  preview: { select: { title: 'title' } },
});

export const bulletCardsSection = defineType({
  name: 'bulletCardsSection',
  title: 'Bullet cards',
  type: 'object',
  fields: [
    headingField,
    introField,
    defineField({
      name: 'items',
      title: 'Cards',
      type: 'array',
      of: [{ type: 'bulletCardItem' }],
      validation: (r) => r.min(2).max(4),
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare({ title }) {
      return { title: title || 'Bullet cards', subtitle: 'Title + bullet list' };
    },
  },
});

export const checklistItem = defineType({
  name: 'checklistItem',
  title: 'Checklist item',
  type: 'object',
  fields: [defineField({ name: 'text', title: 'Text', type: 'string', validation: (r) => r.required() })],
  preview: { select: { title: 'text' } },
});

export const checklistSection = defineType({
  name: 'checklistSection',
  title: 'Checklist',
  type: 'object',
  fields: [
    headingField,
    introField,
    defineField({
      name: 'items',
      title: 'Items',
      type: 'array',
      of: [{ type: 'checklistItem' }],
      validation: (r) => r.min(2),
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare({ title }) {
      return { title: title || 'Checklist', subtitle: 'Check-icon list' };
    },
  },
});

export const yelpReviewItem = defineType({
  name: 'yelpReviewItem',
  title: 'Yelp review',
  type: 'object',
  fields: [
    defineField({ name: 'name', title: 'Reviewer name', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'reviewId', title: 'Yelp review ID', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'userId', title: 'Yelp user ID', type: 'string', validation: (r) => r.required() }),
  ],
  preview: { select: { title: 'name', subtitle: 'reviewId' } },
});

export const yelpReviewsSection = defineType({
  name: 'yelpReviewsSection',
  title: 'Yelp reviews (live)',
  type: 'object',
  description:
    'Shows the latest Yelp reviews (up to 3) from the API. Saved review IDs are ignored. Prefer “Live reviews” to mix Google and Yelp.',
  fields: [
    headingField,
    introField,
    defineField({
      name: 'items',
      title: 'Reviews (unused)',
      type: 'array',
      hidden: true,
      of: [{ type: 'yelpReviewItem' }],
    }),
  ],
  preview: {
    select: { title: 'heading' },
    prepare({ title }) {
      return { title: title || 'Yelp reviews', subtitle: 'Live Yelp feed (max 3)' };
    },
  },
});

export const liveReviewsSection = defineType({
  name: 'liveReviewsSection',
  title: 'Live reviews',
  type: 'object',
  description:
    'Latest Google (up to 3 shown of 5 fetched) and/or Yelp (up to 3) reviews, with View all links to each platform.',
  fields: [
    headingField,
    introField,
    defineField({
      name: 'sources',
      title: 'Sources',
      type: 'string',
      options: {
        list: [
          { title: 'Google + Yelp', value: 'both' },
          { title: 'Google only', value: 'google' },
          { title: 'Yelp only', value: 'yelp' },
        ],
        layout: 'radio',
      },
      initialValue: 'both',
    }),
  ],
  preview: {
    select: { title: 'heading', sources: 'sources' },
    prepare({ title, sources }) {
      const label = sources === 'google' ? 'Google' : sources === 'yelp' ? 'Yelp' : 'Google + Yelp';
      return { title: title || 'Live reviews', subtitle: label };
    },
  },
});
