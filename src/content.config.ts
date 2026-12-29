import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      tools: z.array(z.string()),
      order: z.number(), // position on the homepage
      featured: z.boolean().default(false), // large, full-width card
      cover: image().optional(),
      coverAlt: z.string().default(''),
      // photo fills the frame, render sits inside it, schematic is also inverted for the dark theme
      coverStyle: z.enum(['photo', 'render', 'schematic']).default('photo'),
      repo: z.url().optional(),
      repoLabel: z.string().default('Code on GitHub'),
      video: z.string().optional(), // YouTube video id
      // boards for the 3D viewer; models live in public/models
      boards: z.array(z.object({ label: z.string(), model: z.string(), poster: image(), alt: z.string() })).default([]),
      facts: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    }),
});

export const collections = { projects };
