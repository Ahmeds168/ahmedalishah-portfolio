/**
 * Site-wide feature flags.
 *
 * PODCAST_ENABLED controls whether the podcast section is visible to visitors.
 * Set it to false to hide it without deleting anything: the nav link, the
 * episode pages, the sitemap entries and every cross-link from articles,
 * services and topic hubs all disappear. Set it back to true to restore them.
 *
 * Episode content in src/content/podcast/ is untouched either way.
 */
export const PODCAST_ENABLED = false;

/**
 * Blog view counter. Counts live in Supabase (project Blockchain-Notary, table
 * public.blog_views), reached only through the record_blog_view and
 * get_blog_views functions. The publishable key is meant for browsers; it can
 * only call those two functions.
 */
export const VIEWS_API = {
  url: 'https://urduqqribxoutyzakqhk.supabase.co/rest/v1/rpc',
  key: 'sb_publishable_6ks9QwZCEuIdtCw5i0HJKQ_dNJpU7dp',
  countOn: ['ahmedalishah.vercel.app'], // only the live site adds views; previews and local builds just read
};
