import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const directions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/directions' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    en: z.string(),
    status: z.enum(['open', 'idea']),
    statusLabel: z.string(),
    icon: z.string(),
    graphic: z.string(),
    summary: z.string(),
    lead: z.string(),
    intro: z.array(z.string()),
    tasks: z.array(z.string()),
    steps: z.array(z.object({
      title: z.string(),
      body: z.string(),
    })),
    audience: z.array(z.string()),
    intent: z.string(),
    related: z.array(z.string()).default([]),
    order: z.number().default(0),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    en: z.string(),
    type: z.string(),
    image: z.string(),
    alt: z.string(),
    icon: z.string(),
    summary: z.string(),
    lead: z.string(),
    intro: z.array(z.string()),
    formats: z.array(z.string()),
    prepare: z.array(z.string()),
    steps: z.array(z.object({
      title: z.string(),
      body: z.string(),
    })),
    intent: z.string(),
    related: z.array(z.string()).default([]),
    order: z.number().default(0),
  }),
});

const stories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stories' }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    role: z.string().default('共创访谈'),
    quote: z.string(),
    avatar: z.string().default('fusion-avatar-1.svg'),
    cover: z.string().optional(),
    date: z.string().optional(),
    order: z.number().default(0),
  }),
});

export const collections = { directions, events, stories };
