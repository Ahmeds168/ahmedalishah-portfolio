import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { CATEGORY_SLUGS } from './data/categories';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    category: z.enum(CATEGORY_SLUGS),
    // Optional overrides — normally derived from src/data/categories.ts.
    categoryLabel: z.string().optional(),
    categoryColor: z.string().optional(),
    // Optional: the service offered at the end of the post (a slug from src/data/services.json).
    // Overrides the category default; "none" hides the box.
    service: z.string().optional(),
    banner: z.string(),
    metaLine: z.string(),
    pubDate: z.coerce.date(),
    stack: z.array(z.string()).optional(),
    pullQuote: z.string().optional(),
    codeSnippet: z.object({
      filename: z.string(),
      code: z.string(),
    }).optional(),
    // Optional audio version of the article (e.g. an Urdu podcast of an English post).
    // `path` works like podcast audioPath (resolved against PUBLIC_PODCAST_MEDIA_URL),
    // or can be a full https:// URL or a /public path starting with /audio/.
    audio: z.object({
      path: z.string(),
      language: z.enum(['ur', 'en']).default('ur'),
      duration: z.string().optional(), // display string, e.g. "14 min"
      length: z.string().regex(/^\d+(:\d{1,2}){1,2}$/).optional(), // exact length "19:24", shown before the audio loads
      chapters: z.array(z.object({ time: z.string(), title: z.string() })).optional(),
    }).optional(),
  }),
});

const podcast = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/podcast' }),
  schema: z.object({
    title: z.string(),
    shortDescription: z.string(),
    description: z.string(),
    episodeNumber: z.number(),
    date: z.coerce.date(),
    duration: z.string(),          // e.g. "18 min" — display string
    durationSeconds: z.number().optional(), // for schema.org ISO 8601 duration
    audioPath: z.string().nullable().default(null), // e.g. "/podcasts/001-ai-agents-security/episode.mp3" — resolved against PUBLIC_PODCAST_MEDIA_URL
    topics: z.array(z.string()),
    featured: z.boolean().default(false),
    inThisEpisode: z.array(z.string()),
    timestamps: z.array(z.object({ time: z.string(), label: z.string() })),
    resources: z.array(z.object({ label: z.string(), url: z.string() })).optional(),
    relatedArticles: z.array(z.string()).optional(), // blog post slugs
    relatedEpisodes: z.array(z.string()).optional(), // podcast slugs
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
  }),
});

export const collections = { blog, podcast };
