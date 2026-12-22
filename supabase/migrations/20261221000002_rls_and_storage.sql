-- =============================================================================
-- Vantage News — Row Level Security (RLS) & Storage Policies
-- =============================================================================

-- Role helper functions
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles
  WHERE id = auth.uid() AND is_active = true
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.is_editor_or_above()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_user_role() IN ('super_admin', 'admin', 'editor'), false);
$$;

CREATE OR REPLACE FUNCTION public.is_admin_or_above()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_user_role() IN ('super_admin', 'admin'), false);
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(public.current_user_role() = 'super_admin', false);
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.advertisements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.navigation_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- profiles
-- -----------------------------------------------------------------------------
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin_or_above());

CREATE POLICY "Super admins and admins can update profiles" ON public.profiles
  FOR UPDATE USING (public.is_admin_or_above());

-- -----------------------------------------------------------------------------
-- authors
-- -----------------------------------------------------------------------------
CREATE POLICY "Public can read active authors" ON public.authors
  FOR SELECT USING (is_active = true OR public.is_staff());

CREATE POLICY "Editors+ can manage authors" ON public.authors
  FOR ALL USING (public.is_editor_or_above())
  WITH CHECK (public.is_editor_or_above());

-- -----------------------------------------------------------------------------
-- categories
-- -----------------------------------------------------------------------------
CREATE POLICY "Public can read active categories" ON public.categories
  FOR SELECT USING (is_active = true OR public.is_staff());

CREATE POLICY "Editors+ can manage categories" ON public.categories
  FOR ALL USING (public.is_editor_or_above())
  WITH CHECK (public.is_editor_or_above());

-- -----------------------------------------------------------------------------
-- posts
-- -----------------------------------------------------------------------------
CREATE POLICY "Public can read published posts" ON public.posts
  FOR SELECT USING (
    (status = 'published' AND deleted_at IS NULL AND (published_at IS NULL OR published_at <= timezone('utc', now())))
    OR public.is_editor_or_above()
    OR (public.is_staff() AND created_by = auth.uid())
  );

CREATE POLICY "Authors can insert own drafts" ON public.posts
  FOR INSERT WITH CHECK (
    public.is_editor_or_above()
    OR (public.is_staff() AND created_by = auth.uid() AND status = 'draft')
  );

CREATE POLICY "Editors+ can update any post; authors own drafts" ON public.posts
  FOR UPDATE USING (
    public.is_editor_or_above()
    OR (public.is_staff() AND created_by = auth.uid() AND status = 'draft')
  )
  WITH CHECK (
    public.is_editor_or_above()
    OR (public.is_staff() AND created_by = auth.uid() AND status = 'draft')
  );

CREATE POLICY "Editors+ can delete posts" ON public.posts
  FOR DELETE USING (public.is_editor_or_above());

-- -----------------------------------------------------------------------------
-- post_categories, tags, post_tags
-- -----------------------------------------------------------------------------
CREATE POLICY "Public read post_categories" ON public.post_categories FOR SELECT USING (true);
CREATE POLICY "Staff write post_categories" ON public.post_categories
  FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

CREATE POLICY "Public read tags" ON public.tags FOR SELECT USING (true);
CREATE POLICY "Staff write tags" ON public.tags
  FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

CREATE POLICY "Public read post_tags" ON public.post_tags FOR SELECT USING (true);
CREATE POLICY "Staff write post_tags" ON public.post_tags
  FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff());

-- -----------------------------------------------------------------------------
-- media
-- -----------------------------------------------------------------------------
CREATE POLICY "Public can view media metadata" ON public.media FOR SELECT USING (true);
CREATE POLICY "Staff can upload media metadata" ON public.media
  FOR INSERT WITH CHECK (public.is_staff());
CREATE POLICY "Editors+ or uploader can update media" ON public.media
  FOR UPDATE USING (public.is_editor_or_above() OR uploaded_by = auth.uid());
CREATE POLICY "Admins can delete media" ON public.media
  FOR DELETE USING (public.is_admin_or_above() OR uploaded_by = auth.uid());

-- -----------------------------------------------------------------------------
-- videos
-- -----------------------------------------------------------------------------
CREATE POLICY "Public can read published videos" ON public.videos
  FOR SELECT USING ((status = 'published' AND deleted_at IS NULL) OR public.is_staff());
CREATE POLICY "Editors+ can manage videos" ON public.videos
  FOR ALL USING (public.is_editor_or_above()) WITH CHECK (public.is_editor_or_above());

-- -----------------------------------------------------------------------------
-- advertisements
-- -----------------------------------------------------------------------------
CREATE POLICY "Public can read active advertisements" ON public.advertisements
  FOR SELECT USING (
    (is_active = true
      AND (starts_at IS NULL OR starts_at <= timezone('utc', now()))
      AND (ends_at IS NULL OR ends_at >= timezone('utc', now())))
    OR public.is_admin_or_above()
  );
CREATE POLICY "Admins can manage advertisements" ON public.advertisements
  FOR ALL USING (public.is_admin_or_above()) WITH CHECK (public.is_admin_or_above());

-- -----------------------------------------------------------------------------
-- website_settings
-- -----------------------------------------------------------------------------
CREATE POLICY "Public can read public settings" ON public.website_settings
  FOR SELECT USING (is_public = true OR public.is_admin_or_above());
CREATE POLICY "Admins can manage settings" ON public.website_settings
  FOR ALL USING (public.is_admin_or_above()) WITH CHECK (public.is_admin_or_above());

-- -----------------------------------------------------------------------------
-- pages
-- -----------------------------------------------------------------------------
CREATE POLICY "Public can read published pages" ON public.pages
  FOR SELECT USING (is_published = true OR public.is_admin_or_above());
CREATE POLICY "Admins can manage pages" ON public.pages
  FOR ALL USING (public.is_admin_or_above()) WITH CHECK (public.is_admin_or_above());

-- -----------------------------------------------------------------------------
-- navigation_menus & navigation_items
-- -----------------------------------------------------------------------------
CREATE POLICY "Public can read active menus" ON public.navigation_menus
  FOR SELECT USING (is_active = true OR public.is_admin_or_above());
CREATE POLICY "Admins can manage menus" ON public.navigation_menus
  FOR ALL USING (public.is_admin_or_above()) WITH CHECK (public.is_admin_or_above());

CREATE POLICY "Public can read active menu items" ON public.navigation_items
  FOR SELECT USING (is_active = true OR public.is_admin_or_above());
CREATE POLICY "Admins can manage menu items" ON public.navigation_items
  FOR ALL USING (public.is_admin_or_above()) WITH CHECK (public.is_admin_or_above());

-- -----------------------------------------------------------------------------
-- newsletter_subscribers
-- -----------------------------------------------------------------------------
CREATE POLICY "Anyone can subscribe to newsletter" ON public.newsletter_subscribers
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can manage subscribers" ON public.newsletter_subscribers
  FOR SELECT USING (public.is_admin_or_above());
CREATE POLICY "Admins can update subscribers" ON public.newsletter_subscribers
  FOR UPDATE USING (public.is_admin_or_above());
CREATE POLICY "Admins can delete subscribers" ON public.newsletter_subscribers
  FOR DELETE USING (public.is_admin_or_above());

-- -----------------------------------------------------------------------------
-- post_views & audit_logs & contact_messages
-- -----------------------------------------------------------------------------
CREATE POLICY "Admins can read post_views" ON public.post_views
  FOR SELECT USING (public.is_editor_or_above());

CREATE POLICY "Admins can read audit_logs" ON public.audit_logs
  FOR SELECT USING (public.is_admin_or_above());
CREATE POLICY "Staff can insert audit_logs" ON public.audit_logs
  FOR INSERT WITH CHECK (public.is_staff());

CREATE POLICY "Anyone can submit contact messages" ON public.contact_messages
  FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can read/update contact messages" ON public.contact_messages
  FOR SELECT USING (public.is_admin_or_above());
CREATE POLICY "Admins can update contact messages" ON public.contact_messages
  FOR UPDATE USING (public.is_admin_or_above());

-- -----------------------------------------------------------------------------
-- Supabase Storage Bucket & Policies
-- -----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media',
  'media',
  true,
  52428800, -- 50 MB
  ARRAY[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/svg+xml',
    'image/x-icon',
    'video/mp4',
    'video/webm'
  ]
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read media bucket"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'media');

CREATE POLICY "Authenticated staff upload media bucket"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'media' AND public.is_staff());

CREATE POLICY "Authenticated staff update media bucket"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'media' AND public.is_staff());

CREATE POLICY "Admins delete media bucket"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'media' AND public.is_admin_or_above());
