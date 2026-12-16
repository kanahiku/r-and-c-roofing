import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';

import { schemaTypes } from './schemas';
import { singletonTypes, structure } from './structure';
import { withMassicSchema } from '@massic/sections/sanity';
import { massicPublishingPlugin } from '@massic/sections/sanity/publishing';

export default defineConfig({
  name: 'rc-roofing',
  title: 'R&C Roofing',

  // Fill in your Project ID and dataset after creating the project on sanity.io
  projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? '',
  dataset: process.env.SANITY_STUDIO_DATASET ?? 'production',

  plugins: [structureTool({ structure }), visionTool(), massicPublishingPlugin()],

  schema: {
    types: withMassicSchema(schemaTypes, { publishing: true }),
  },

  document: {
    // Singletons are edited from the sidebar and cannot be created, duplicated, or deleted.
    newDocumentOptions: (prev, { creationContext }) =>
      creationContext.type === 'global' ? prev.filter((item) => !singletonTypes.has(item.templateId)) : prev,
    actions: (prev, { schemaType }) =>
      singletonTypes.has(schemaType)
        ? prev.filter(({ action }) => action && !['unpublish', 'delete', 'duplicate'].includes(action))
        : prev,
  },
});
