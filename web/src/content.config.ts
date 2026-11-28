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
    date: z.union([z.string(), z.date()]).transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)).optional(),
    order: z.number().default(0),
  }),
});

const eventRecaps = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/event-recaps' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    date: z.union([z.string(), z.date()]).transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v)),
    location: z.string().default('线上 / 社区空间'),
    eventType: z.string().default('线下主题活动'),
    cover: z.string().default('fusion-event-talk.svg'),
    alt: z.string().default('往期活动现场回顾配图'),
    summary: z.string(),
    highlights: z.array(z.string()).default([]),
    order: z.number().default(0),
  }),
});

const showcase = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/showcase' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    direction: z.enum(['open-source', 'creative-lab', 'product-build', 'community-tools']).default('open-source'),
    status: z.enum(['active', 'incubating', 'archived']).default('active'),
    statusLabel: z.string().default('共建中'),
    repoUrl: z.string().optional(),
    demoUrl: z.string().optional(),
    maintainer: z.string().default('启元社区'),
    leadName: z.string().optional(),
    leadHandle: z.string().optional(),
    leadUrl: z.string().optional(),
    leadBio: z.string().optional(),
    tags: z.array(z.string()).default([]),
    summary: z.string(),
    order: z.number().default(0),
  }),
});

export const collections = { directions, events, stories, eventRecaps, showcase };
