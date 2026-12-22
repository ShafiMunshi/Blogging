import type { MetadataRoute } from 'next';
import { getSiteUrl, isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { SEED_CATEGORIES, SEED_PAGES, SEED_POSTS, SEED_VIDEOS } from '@/features/public/seed-fallback';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: new Date(), changeFrequency: 'hourly', priority: 1 },
    { url: `${siteUrl}/videos`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    { url: `${siteUrl}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
  ];

  if (!isSupabaseConfigured()) {
    for (const c of SEED_CATEGORIES) {
      entries.push({ url: `${siteUrl}/category/${c.slug}`, lastModified: new Date(c.updated_at), changeFrequency: 'daily', priority: 0.8 });
    }
    for (const p of SEED_POSTS) {
      entries.push({ url: `${siteUrl}/news/${p.slug}`, lastModified: new Date(p.updated_at), changeFrequency: 'daily', priority: 0.9 });
    }
    for (const v of SEED_VIDEOS) {
      entries.push({ url: `${siteUrl}/videos/${v.slug}`, lastModified: new Date(v.updated_at), changeFrequency: 'weekly', priority: 0.7 });
    }
    for (const pg of SEED_PAGES) {
      entries.push({ url: `${siteUrl}/page/${pg.slug}`, lastModified: new Date(pg.updated_at), changeFrequency: 'monthly', priority: 0.5 });
    }
    return entries;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return entries;

  const nowIso = new Date().toISOString();
  const [postsRes, catsRes, videosRes, pagesRes] = await Promise.all([
    supabase
      .from('posts')
      .select('slug, updated_at, published_at')
      .eq('status', 'published')
      .is('deleted_at', null)
      .lte('published_at', nowIso)
      .order('published_at', { ascending: false })
      .limit(1000),
    supabase.from('categories').select('slug, updated_at').eq('is_active', true),
    supabase.from('videos').select('slug, updated_at').eq('status', 'published').is('deleted_at', null).limit(300),
    supabase.from('pages').select('slug, updated_at').eq('is_published', true),
  ]);

  for (const c of catsRes.data ?? []) {
    entries.push({ url: `${siteUrl}/category/${c.slug}`, lastModified: new Date(c.updated_at), changeFrequency: 'daily', priority: 0.8 });
  }
  for (const p of postsRes.data ?? []) {
    entries.push({ url: `${siteUrl}/news/${p.slug}`, lastModified: new Date(p.updated_at || p.published_at), changeFrequency: 'daily', priority: 0.9 });
  }
  for (const v of videosRes.data ?? []) {
    entries.push({ url: `${siteUrl}/videos/${v.slug}`, lastModified: new Date(v.updated_at), changeFrequency: 'weekly', priority: 0.7 });
  }
  for (const pg of pagesRes.data ?? []) {
    entries.push({ url: `${siteUrl}/page/${pg.slug}`, lastModified: new Date(pg.updated_at), changeFrequency: 'monthly', priority: 0.5 });
  }

  return entries;
}
