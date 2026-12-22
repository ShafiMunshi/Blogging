import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import {
  DEFAULT_SETTINGS,
  SEED_ADS,
  SEED_AUTHORS,
  SEED_CATEGORIES,
  SEED_NAV_ITEMS,
  SEED_PAGES,
  SEED_POSTS,
  SEED_VIDEOS,
} from '@/features/public/seed-fallback';
import type {
  AdPosition,
  Advertisement,
  Author,
  Category,
  NavigationItem,
  Post,
  StaticPage,
  Tag,
  VideoPost,
  WebsiteSettingsBundle,
} from '@/types/database';

const POST_SELECT = `
  *,
  category:categories!posts_primary_category_id_fkey(*),
  author:authors(*),
  post_tags(tag:tags(*))
`;

function normalizePost(row: Record<string, unknown>): Post {
  const postTags = Array.isArray(row.post_tags)
    ? (row.post_tags as Array<{ tag?: Tag | null }>)
        .map((pt) => pt.tag)
        .filter((t): t is Tag => Boolean(t))
    : [];

  return {
    ...(row as unknown as Post),
    tags: postTags,
  };
}

export async function getWebsiteSettings(): Promise<WebsiteSettingsBundle> {
  if (!isSupabaseConfigured()) return DEFAULT_SETTINGS;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return DEFAULT_SETTINGS;

  const { data, error } = await supabase
    .from('website_settings')
    .select('key, value')
    .eq('is_public', true);

  if (error || !data || data.length === 0) return DEFAULT_SETTINGS;

  const map = new Map<string, Record<string, unknown>>();
  for (const row of data) {
    map.set(row.key, (row.value ?? {}) as Record<string, unknown>);
  }

  return {
    branding: { ...DEFAULT_SETTINGS.branding, ...(map.get('branding') ?? {}) },
    appearance: { ...DEFAULT_SETTINGS.appearance, ...(map.get('appearance') ?? {}) },
    general: { ...DEFAULT_SETTINGS.general, ...(map.get('general') ?? {}) },
    social: { ...DEFAULT_SETTINGS.social, ...(map.get('social') ?? {}) },
    homepage: { ...DEFAULT_SETTINGS.homepage, ...(map.get('homepage') ?? {}) },
    seo: { ...DEFAULT_SETTINGS.seo, ...(map.get('seo') ?? {}) },
  };
}

export async function getHeaderNavigation(): Promise<NavigationItem[]> {
  if (!isSupabaseConfigured()) return SEED_NAV_ITEMS;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return SEED_NAV_ITEMS;

  const { data: menu } = await supabase
    .from('navigation_menus')
    .select('id')
    .eq('location', 'header')
    .eq('is_active', true)
    .limit(1)
    .maybeSingle();

  if (!menu) return SEED_NAV_ITEMS;

  const { data: items } = await supabase
    .from('navigation_items')
    .select(`*, category:categories(slug, name), page:pages(slug, title)`)
    .eq('menu_id', menu.id)
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (!items || items.length === 0) return SEED_NAV_ITEMS;

  const resolved: NavigationItem[] = items.map((item) => {
    const cat = item.category as { slug: string; name: string } | null;
    const pg = item.page as { slug: string; title: string } | null;
    let href = item.custom_url || '/';
    if (item.item_type === 'category' && cat?.slug) href = `/category/${cat.slug}`;
    if (item.item_type === 'page' && pg?.slug) href = `/page/${pg.slug}`;

    return {
      ...(item as unknown as NavigationItem),
      href,
      children: [],
    };
  });

  // Build nested tree
  const byId = new Map(resolved.map((i) => [i.id, i]));
  const roots: NavigationItem[] = [];
  for (const item of resolved) {
    if (item.parent_id && byId.has(item.parent_id)) {
      byId.get(item.parent_id)!.children!.push(item);
    } else {
      roots.push(item);
    }
  }
  return roots;
}

export async function getActiveCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) return SEED_CATEGORIES;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return SEED_CATEGORIES;

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (error || !data) return [];
  return data as Category[];
}

export async function getBreakingNews(limit = 8): Promise<Post[]> {
  if (!isSupabaseConfigured()) {
    return SEED_POSTS.filter((p) => p.is_breaking).slice(0, limit);
  }
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const nowIso = new Date().toISOString();
  const { data } = await supabase
    .from('posts')
    .select(POST_SELECT)
    .eq('status', 'published')
    .eq('is_breaking', true)
    .is('deleted_at', null)
    .lte('published_at', nowIso)
    .order('breaking_priority', { ascending: false })
    .order('published_at', { ascending: false })
    .limit(limit);

  return (data ?? []).map((r) => normalizePost(r as Record<string, unknown>));
}

export async function getHomepageData() {
  const [settings, categories, breakingNews, ads] = await Promise.all([
    getWebsiteSettings(),
    getActiveCategories(),
    getBreakingNews(10),
    getActiveAdvertisements(),
  ]);

  if (!isSupabaseConfigured()) {
    const heroMain = SEED_POSTS.find((p) => p.homepage_slot === 'hero_main') ?? SEED_POSTS[0];
    const heroSecondary = SEED_POSTS.filter((p) => p.homepage_slot === 'hero_secondary').slice(0, 4);
    const latestPosts = SEED_POSTS.slice(0, 9);
    const mostRead = [...SEED_POSTS].sort((a, b) => b.view_count - a.view_count).slice(0, 5);
    const trending = SEED_POSTS.slice(1, 6);
    const editorsChoice = SEED_POSTS.filter((p) => p.is_editors_choice).slice(
      0,
      settings.homepage.editorsChoiceCount
    );
    const homepageCategories = categories
      .filter((c) => c.show_on_homepage)
      .sort((a, b) => a.homepage_order - b.homepage_order)
      .map((category) => ({
        category,
        posts: SEED_POSTS.filter((p) => p.primary_category_id === category.id).slice(
          0,
          settings.homepage.articlesPerCategorySection
        ),
      }))
      .filter((section) => section.posts.length > 0);

    return {
      settings,
      categories,
      breakingNews,
      heroMain,
      heroSecondary,
      latestPosts,
      mostRead,
      trending,
      editorsChoice,
      homepageCategories,
      videos: SEED_VIDEOS,
      ads,
      isDemoFallback: true,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      settings,
      categories,
      breakingNews,
      heroMain: null,
      heroSecondary: [],
      latestPosts: [],
      mostRead: [],
      trending: [],
      editorsChoice: [],
      homepageCategories: [],
      videos: [],
      ads,
      isDemoFallback: false,
    };
  }

  const nowIso = new Date().toISOString();
  const baseQuery = () =>
    supabase
      .from('posts')
      .select(POST_SELECT)
      .eq('status', 'published')
      .is('deleted_at', null)
      .lte('published_at', nowIso);

  const [
    heroMainRes,
    heroSecondaryRes,
    latestRes,
    mostReadRes,
    trendingRes,
    editorsChoiceRes,
    videosRes,
  ] = await Promise.all([
    baseQuery().eq('homepage_slot', 'hero_main').order('published_at', { ascending: false }).limit(1),
    baseQuery().eq('homepage_slot', 'hero_secondary').order('published_at', { ascending: false }).limit(4),
    baseQuery().order('published_at', { ascending: false }).limit(12),
    baseQuery().order('view_count', { ascending: false }).limit(5),
    baseQuery()
      .gte('published_at', new Date(Date.now() - 7 * 86400 * 1000).toISOString())
      .order('view_count', { ascending: false })
      .limit(5),
    baseQuery()
      .eq('is_editors_choice', true)
      .order('editors_choice_order', { ascending: true })
      .order('published_at', { ascending: false })
      .limit(settings.homepage.editorsChoiceCount),
    supabase
      .from('videos')
      .select(`*, category:categories(*), author:authors(*)`)
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('published_at', { ascending: false })
      .limit(4),
  ]);

  const heroMain = heroMainRes.data?.[0]
    ? normalizePost(heroMainRes.data[0] as Record<string, unknown>)
    : null;
  const heroSecondary = (heroSecondaryRes.data ?? []).map((r) =>
    normalizePost(r as Record<string, unknown>)
  );
  const latestPosts = (latestRes.data ?? []).map((r) =>
    normalizePost(r as Record<string, unknown>)
  );
  const mostRead = (mostReadRes.data ?? []).map((r) =>
    normalizePost(r as Record<string, unknown>)
  );
  const trending =
    (trendingRes.data?.length ?? 0) > 0
      ? (trendingRes.data ?? []).map((r) => normalizePost(r as Record<string, unknown>))
      : mostRead;
  const editorsChoice = (editorsChoiceRes.data ?? []).map((r) =>
    normalizePost(r as Record<string, unknown>)
  );

  const visibleCats = categories
    .filter((c) => c.show_on_homepage)
    .sort((a, b) => a.homepage_order - b.homepage_order);

  const homepageCategories = await Promise.all(
    visibleCats.map(async (category) => {
      const { data } = await baseQuery()
        .eq('primary_category_id', category.id)
        .order('published_at', { ascending: false })
        .limit(settings.homepage.articlesPerCategorySection);

      return {
        category,
        posts: (data ?? []).map((r) => normalizePost(r as Record<string, unknown>)),
      };
    })
  );

  return {
    settings,
    categories,
    breakingNews,
    heroMain,
    heroSecondary,
    latestPosts,
    mostRead,
    trending,
    editorsChoice,
    homepageCategories: homepageCategories.filter((s) => s.posts.length > 0),
    videos: (videosRes.data ?? []) as VideoPost[],
    ads,
    isDemoFallback: false,
  };
}

export async function getActiveAdvertisements(): Promise<Record<AdPosition, Advertisement | null>> {
  const empty: Record<AdPosition, Advertisement | null> = {
    header_below_ticker: null,
    homepage_below_hero: null,
    sidebar_top: null,
    sidebar_middle: null,
    article_top: null,
    article_inline: null,
    footer_top: null,
  };

  if (!isSupabaseConfigured()) {
    for (const ad of SEED_ADS) {
      if (!empty[ad.position]) empty[ad.position] = ad;
    }
    return empty;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return empty;

  const { data } = await supabase
    .from('advertisements')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  const now = Date.now();
  for (const ad of (data ?? []) as Advertisement[]) {
    if (ad.starts_at && Date.parse(ad.starts_at) > now) continue;
    if (ad.ends_at && Date.parse(ad.ends_at) < now) continue;
    if (!empty[ad.position]) {
      empty[ad.position] = ad;
    }
  }
  return empty;
}

export async function getPostBySlug(slug: string, allowPreview = false): Promise<Post | null> {
  if (!isSupabaseConfigured()) {
    return SEED_POSTS.find((p) => p.slug === slug) ?? null;
  }
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  let query = supabase
    .from('posts')
    .select(POST_SELECT)
    .eq('slug', slug)
    .is('deleted_at', null);

  if (!allowPreview) {
    query = query.eq('status', 'published').lte('published_at', new Date().toISOString());
  }

  const { data } = await query.maybeSingle();
  return data ? normalizePost(data as Record<string, unknown>) : null;
}

export async function getRelatedPosts(postId: string, categoryId: string | null, limit = 4): Promise<Post[]> {
  if (!isSupabaseConfigured()) {
    return SEED_POSTS.filter((p) => p.id !== postId && (!categoryId || p.primary_category_id === categoryId)).slice(0, limit);
  }
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from('posts')
    .select(POST_SELECT)
    .eq('status', 'published')
    .is('deleted_at', null)
    .neq('id', postId)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .limit(limit);

  if (categoryId) query = query.eq('primary_category_id', categoryId);

  const { data } = await query;
  return (data ?? []).map((r) => normalizePost(r as Record<string, unknown>));
}

export async function getCategoryWithPosts(slug: string, page = 1, pageSize = 12) {
  if (!isSupabaseConfigured()) {
    const category = SEED_CATEGORIES.find((c) => c.slug === slug) ?? null;
    if (!category) return { category: null, posts: [], total: 0 };
    const all = SEED_POSTS.filter((p) => p.primary_category_id === category.id);
    const start = (page - 1) * pageSize;
    return { category, posts: all.slice(start, start + pageSize), total: all.length };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { category: null, posts: [], total: 0 };

  const { data: category } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (!category) return { category: null, posts: [], total: 0 };

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, count } = await supabase
    .from('posts')
    .select(POST_SELECT, { count: 'exact' })
    .eq('primary_category_id', category.id)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .range(from, to);

  return {
    category: category as Category,
    posts: (data ?? []).map((r) => normalizePost(r as Record<string, unknown>)),
    total: count ?? 0,
  };
}

export async function getAuthorWithPosts(slug: string, page = 1, pageSize = 12) {
  if (!isSupabaseConfigured()) {
    const author = SEED_AUTHORS.find((a) => a.slug === slug) ?? null;
    if (!author) return { author: null, posts: [], total: 0 };
    const all = SEED_POSTS.filter((p) => p.author_id === author.id);
    const start = (page - 1) * pageSize;
    return { author, posts: all.slice(start, start + pageSize), total: all.length };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { author: null, posts: [], total: 0 };

  const { data: author } = await supabase
    .from('authors')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .maybeSingle();

  if (!author) return { author: null, posts: [], total: 0 };

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, count } = await supabase
    .from('posts')
    .select(POST_SELECT, { count: 'exact' })
    .eq('author_id', author.id)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .range(from, to);

  return {
    author: author as Author,
    posts: (data ?? []).map((r) => normalizePost(r as Record<string, unknown>)),
    total: count ?? 0,
  };
}

export async function getTagWithPosts(slug: string, page = 1, pageSize = 12) {
  if (!isSupabaseConfigured()) {
    const matching = SEED_POSTS.filter((p) => p.tags?.some((t) => t.slug === slug));
    const tag = matching[0]?.tags?.find((t) => t.slug === slug) ?? null;
    return { tag, posts: matching.slice((page - 1) * pageSize, page * pageSize), total: matching.length };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { tag: null, posts: [], total: 0 };

  const { data: tag } = await supabase.from('tags').select('*').eq('slug', slug).maybeSingle();
  if (!tag) return { tag: null, posts: [], total: 0 };

  const { data: joins } = await supabase
    .from('post_tags')
    .select('post_id')
    .eq('tag_id', tag.id);

  const postIds = (joins ?? []).map((j) => j.post_id);
  if (postIds.length === 0) return { tag: tag as Tag, posts: [], total: 0 };

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, count } = await supabase
    .from('posts')
    .select(POST_SELECT, { count: 'exact' })
    .in('id', postIds)
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', new Date().toISOString())
    .order('published_at', { ascending: false })
    .range(from, to);

  return {
    tag: tag as Tag,
    posts: (data ?? []).map((r) => normalizePost(r as Record<string, unknown>)),
    total: count ?? 0,
  };
}

export async function searchPublishedPosts(queryText: string, page = 1, pageSize = 12) {
  const q = queryText.trim();
  if (!q) return { posts: [], total: 0 };

  if (!isSupabaseConfigured()) {
    const lower = q.toLowerCase();
    const matched = SEED_POSTS.filter(
      (p) =>
        p.title.toLowerCase().includes(lower) ||
        p.excerpt.toLowerCase().includes(lower) ||
        p.category?.name.toLowerCase().includes(lower)
    );
    const start = (page - 1) * pageSize;
    return { posts: matched.slice(start, start + pageSize), total: matched.length };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { posts: [], total: 0 };

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const pattern = `%${q.replace(/[%_]/g, '')}%`;

  const { data, count } = await supabase
    .from('posts')
    .select(POST_SELECT, { count: 'exact' })
    .eq('status', 'published')
    .is('deleted_at', null)
    .lte('published_at', new Date().toISOString())
    .or(`title.ilike.${pattern},excerpt.ilike.${pattern}`)
    .order('published_at', { ascending: false })
    .range(from, to);

  return {
    posts: (data ?? []).map((r) => normalizePost(r as Record<string, unknown>)),
    total: count ?? 0,
  };
}

export async function getPublishedVideos(page = 1, pageSize = 12) {
  if (!isSupabaseConfigured()) {
    const start = (page - 1) * pageSize;
    return { videos: SEED_VIDEOS.slice(start, start + pageSize), total: SEED_VIDEOS.length };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { videos: [], total: 0 };

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, count } = await supabase
    .from('videos')
    .select(`*, category:categories(*), author:authors(*)`, { count: 'exact' })
    .eq('status', 'published')
    .is('deleted_at', null)
    .order('published_at', { ascending: false })
    .range(from, to);

  return { videos: (data ?? []) as VideoPost[], total: count ?? 0 };
}

export async function getVideoBySlug(slug: string): Promise<VideoPost | null> {
  if (!isSupabaseConfigured()) {
    return SEED_VIDEOS.find((v) => v.slug === slug) ?? null;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from('videos')
    .select(`*, category:categories(*), author:authors(*)`)
    .eq('slug', slug)
    .eq('status', 'published')
    .is('deleted_at', null)
    .maybeSingle();

  return (data as VideoPost) ?? null;
}

export async function getStaticPageBySlug(slug: string): Promise<StaticPage | null> {
  if (!isSupabaseConfigured()) {
    return SEED_PAGES.find((p) => p.slug === slug) ?? null;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from('pages')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  return (data as StaticPage) ?? null;
}

export async function getPublishedPages(): Promise<StaticPage[]> {
  if (!isSupabaseConfigured()) return SEED_PAGES;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from('pages')
    .select('*')
    .eq('is_published', true)
    .order('title', { ascending: true });

  return (data ?? []) as StaticPage[];
}
