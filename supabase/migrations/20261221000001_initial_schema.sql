-- =============================================================================
-- Vantage News — Initial PostgreSQL Schema
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------
CREATE TYPE public.user_role AS ENUM ('super_admin', 'admin', 'editor', 'author');
CREATE TYPE public.post_status AS ENUM ('draft', 'scheduled', 'published', 'archived');
CREATE TYPE public.homepage_slot AS ENUM ('none', 'hero_main', 'hero_secondary', 'editors_choice');
CREATE TYPE public.ad_position AS ENUM (
  'header_below_ticker',
  'homepage_below_hero',
  'sidebar_top',
  'sidebar_middle',
  'article_top',
  'article_inline',
  'footer_top'
);
CREATE TYPE public.ad_type AS ENUM ('image', 'html');
CREATE TYPE public.media_type AS ENUM ('image', 'video', 'document');
CREATE TYPE public.video_provider AS ENUM ('youtube', 'vimeo', 'upload');
CREATE TYPE public.subscriber_status AS ENUM ('active', 'unsubscribed', 'bounced');
CREATE TYPE public.nav_item_type AS ENUM ('category', 'page', 'custom');

-- -----------------------------------------------------------------------------
-- Timestamp trigger helper (preserves created_at and published_at)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- -----------------------------------------------------------------------------
-- 1. profiles (1:1 with auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  role public.user_role NOT NULL DEFAULT 'author',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Automatically create profile on Supabase Auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(COALESCE(NEW.email, ''), '@', 1)),
    'author'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 2. authors
-- -----------------------------------------------------------------------------
CREATE TABLE public.authors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  designation TEXT NOT NULL DEFAULT 'স্টাফ রিপোর্টার',
  bio TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  email TEXT,
  social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_authors_slug ON public.authors(slug);
CREATE INDEX idx_authors_profile_id ON public.authors(profile_id);

CREATE TRIGGER trg_authors_updated_at
  BEFORE UPDATE ON public.authors
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 3. categories
-- -----------------------------------------------------------------------------
CREATE TABLE public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  color TEXT NOT NULL DEFAULT '#C81E1E',
  parent_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  show_on_homepage BOOLEAN NOT NULL DEFAULT true,
  homepage_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_categories_slug ON public.categories(slug);
CREATE INDEX idx_categories_homepage ON public.categories(is_active, show_on_homepage, homepage_order);

CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 4. posts (News Articles)
-- -----------------------------------------------------------------------------
CREATE TABLE public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  featured_image_url TEXT,
  featured_image_caption TEXT,
  featured_image_alt TEXT,
  additional_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  primary_category_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT,
  author_id UUID REFERENCES public.authors(id) ON DELETE SET NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  status public.post_status NOT NULL DEFAULT 'draft',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_breaking BOOLEAN NOT NULL DEFAULT false,
  breaking_priority INTEGER NOT NULL DEFAULT 0,
  is_editors_choice BOOLEAN NOT NULL DEFAULT false,
  editors_choice_order INTEGER NOT NULL DEFAULT 0,
  homepage_slot public.homepage_slot NOT NULL DEFAULT 'none',
  video_url TEXT,
  video_thumbnail_url TEXT,
  reading_time_minutes INTEGER NOT NULL DEFAULT 2 CHECK (reading_time_minutes >= 1),
  view_count BIGINT NOT NULL DEFAULT 0 CHECK (view_count >= 0),
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  canonical_url TEXT,
  og_image_url TEXT,
  -- Independent UTC timestamps
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  published_at TIMESTAMPTZ,
  scheduled_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_posts_slug ON public.posts(slug);
CREATE INDEX idx_posts_public_feed ON public.posts(status, published_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_posts_category ON public.posts(primary_category_id, published_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_posts_author ON public.posts(author_id, published_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX idx_posts_breaking ON public.posts(is_breaking, breaking_priority DESC, published_at DESC) WHERE deleted_at IS NULL AND status = 'published';
CREATE INDEX idx_posts_homepage_slot ON public.posts(homepage_slot, published_at DESC) WHERE deleted_at IS NULL AND status = 'published';
CREATE INDEX idx_posts_scheduled ON public.posts(status, scheduled_at) WHERE status = 'scheduled' AND deleted_at IS NULL;
CREATE INDEX idx_posts_views ON public.posts(view_count DESC) WHERE deleted_at IS NULL AND status = 'published';
CREATE INDEX idx_posts_title_trgm ON public.posts USING GIN (title gin_trgm_ops);

CREATE TRIGGER trg_posts_updated_at
  BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 5. post_categories (M:N secondary categories)
-- -----------------------------------------------------------------------------
CREATE TABLE public.post_categories (
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, category_id)
);

CREATE INDEX idx_post_categories_category_id ON public.post_categories(category_id);

-- -----------------------------------------------------------------------------
-- 6. tags & 7. post_tags
-- -----------------------------------------------------------------------------
CREATE TABLE public.tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.post_tags (
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

CREATE INDEX idx_post_tags_tag_id ON public.post_tags(tag_id);

-- -----------------------------------------------------------------------------
-- 8. media (Supabase Storage Metadata)
-- -----------------------------------------------------------------------------
CREATE TABLE public.media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL UNIQUE,
  bucket TEXT NOT NULL DEFAULT 'media',
  public_url TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size BIGINT NOT NULL CHECK (file_size >= 0),
  media_type public.media_type NOT NULL DEFAULT 'image',
  width INTEGER,
  height INTEGER,
  alt_text TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_media_type_created ON public.media(media_type, created_at DESC);

CREATE TRIGGER trg_media_updated_at
  BEFORE UPDATE ON public.media
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 9. videos
-- -----------------------------------------------------------------------------
CREATE TABLE public.videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  provider public.video_provider NOT NULL DEFAULT 'youtube',
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  duration TEXT,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  author_id UUID REFERENCES public.authors(id) ON DELETE SET NULL,
  status public.post_status NOT NULL DEFAULT 'draft',
  is_featured BOOLEAN NOT NULL DEFAULT false,
  view_count BIGINT NOT NULL DEFAULT 0 CHECK (view_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  published_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_videos_public ON public.videos(status, published_at DESC) WHERE deleted_at IS NULL;

CREATE TRIGGER trg_videos_updated_at
  BEFORE UPDATE ON public.videos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 10. advertisements
-- -----------------------------------------------------------------------------
CREATE TABLE public.advertisements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  ad_type public.ad_type NOT NULL DEFAULT 'image',
  position public.ad_position NOT NULL,
  desktop_image_url TEXT,
  mobile_image_url TEXT,
  html_content TEXT,
  destination_url TEXT,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  impressions BIGINT NOT NULL DEFAULT 0 CHECK (impressions >= 0),
  clicks BIGINT NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_ads_position_active ON public.advertisements(position, is_active, display_order);

CREATE TRIGGER trg_advertisements_updated_at
  BEFORE UPDATE ON public.advertisements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 11. website_settings
-- -----------------------------------------------------------------------------
CREATE TABLE public.website_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_public BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_website_settings_updated_at
  BEFORE UPDATE ON public.website_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 12. pages (Static CMS Pages)
-- -----------------------------------------------------------------------------
CREATE TABLE public.pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  seo_title TEXT,
  seo_description TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER trg_pages_updated_at
  BEFORE UPDATE ON public.pages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 13. navigation_menus & 14. navigation_items
-- -----------------------------------------------------------------------------
CREATE TABLE public.navigation_menus (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  location TEXT NOT NULL DEFAULT 'header',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.navigation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  menu_id UUID NOT NULL REFERENCES public.navigation_menus(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES public.navigation_items(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  item_type public.nav_item_type NOT NULL DEFAULT 'category',
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  page_id UUID REFERENCES public.pages(id) ON DELETE SET NULL,
  custom_url TEXT,
  open_in_new_tab BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_nav_items_menu_order ON public.navigation_items(menu_id, display_order);

CREATE TRIGGER trg_nav_menus_updated_at
  BEFORE UPDATE ON public.navigation_menus
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_nav_items_updated_at
  BEFORE UPDATE ON public.navigation_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 15. newsletter_subscribers
-- -----------------------------------------------------------------------------
CREATE TABLE public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  status public.subscriber_status NOT NULL DEFAULT 'active',
  unsubscribe_token TEXT NOT NULL UNIQUE DEFAULT replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  unsubscribed_at TIMESTAMPTZ
);

CREATE INDEX idx_newsletter_status ON public.newsletter_subscribers(status, subscribed_at DESC);

-- -----------------------------------------------------------------------------
-- 16. post_views
-- -----------------------------------------------------------------------------
CREATE TABLE public.post_views (
  id BIGSERIAL PRIMARY KEY,
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  viewer_hash TEXT,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_post_views_recent ON public.post_views(viewed_at DESC, post_id);

-- -----------------------------------------------------------------------------
-- 17. audit_logs
-- -----------------------------------------------------------------------------
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  actor_email TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);

-- -----------------------------------------------------------------------------
-- 18. contact_messages
-- -----------------------------------------------------------------------------
CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- -----------------------------------------------------------------------------
-- RPC Functions for atomic view tracking, ad tracking, and scheduled publishing
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.record_post_view(p_post_id UUID, p_viewer_hash TEXT DEFAULT NULL)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.post_views (post_id, viewer_hash) VALUES (p_post_id, p_viewer_hash);
  UPDATE public.posts
  SET view_count = view_count + 1
  WHERE id = p_post_id AND status = 'published' AND deleted_at IS NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.track_ad_event(p_ad_id UUID, p_event TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_event = 'impression' THEN
    UPDATE public.advertisements SET impressions = impressions + 1 WHERE id = p_ad_id;
  ELSIF p_event = 'click' THEN
    UPDATE public.advertisements SET clicks = clicks + 1 WHERE id = p_ad_id;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.publish_due_scheduled_posts()
RETURNS TABLE(post_id UUID, slug TEXT, title TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  UPDATE public.posts
  SET
    status = 'published',
    published_at = COALESCE(published_at, scheduled_at, timezone('utc', now())),
    updated_at = timezone('utc', now())
  WHERE status = 'scheduled'
    AND deleted_at IS NULL
    AND scheduled_at IS NOT NULL
    AND scheduled_at <= timezone('utc', now())
  RETURNING id, posts.slug, posts.title;
END;
$$;
