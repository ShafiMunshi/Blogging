# Vantage News — System Architecture

## 1. High-Level Architecture

```text
Browser / Crawler
   │
   ├── Public Routes (RSC + ISR + On-Demand Revalidation)
   │     /, /news/[slug], /category/[slug], /author/[slug],
   │     /tag/[slug], /search, /videos, /videos/[slug],
   │     /page/[slug], /contact, /sitemap.xml, /robots.txt
   │
   ├── Admin CMS Routes (Protected via Middleware + Server RBAC)
   │     /admin, /admin/posts, /admin/categories, /admin/media,
   │     /admin/authors, /admin/videos, /admin/advertisements,
   │     /admin/menus, /admin/settings, /admin/pages,
   │     /admin/newsletter, /admin/users, /admin/audit-logs
   │
   ├── Route Handlers (/api/*)
   │     - Public: /api/newsletter, /api/newsletter/unsubscribe,
   │               /api/views, /api/ads/track, /api/contact
   │     - Admin:  /api/admin/* (Session + Role verified + Audit logged + Revalidated)
   │     - Cron:   /api/cron/publish-scheduled (Bearer CRON_SECRET)
   │
   └── Supabase Platform
         - PostgreSQL (17+ normalized tables + RLS + Indexes + Triggers)
         - Supabase Auth (Email/Password + JWT cookies via @supabase/ssr)
         - Supabase Storage (Public media bucket with strict RLS write policies)

Netlify Platform
   - @netlify/plugin-nextjs (App Router SSR, ISR, On-Demand Revalidation)
   - Netlify Scheduled Function (netlify/functions/publish-scheduled.ts, every 5m)
```

## 2. Database Schema & Relationships

- `profiles` (1:1 with `auth.users`, stores `role`: `super_admin | admin | editor | author`, `is_active`)
- `authors` (editorial bylines; optional `profile_id` FK)
- `categories` (hierarchical via `parent_id`, accent `color`, `display_order`, `show_on_homepage`, `is_active`)
- `posts` (UUID PK, `primary_category_id`, `author_id`, `status`, `is_featured`, `is_breaking`, `is_editors_choice`, `homepage_slot`, independent `created_at`, `updated_at`, `published_at`, `scheduled_at`, soft-delete `deleted_at`, SEO fields)
- `post_categories` (M:N join between `posts` and `categories`)
- `tags` & `post_tags` (M:N tagging)
- `media` (Supabase Storage object metadata: `bucket`, `storage_path`, `public_url`, `mime_type`, `file_size`, `media_type`, `alt_text`, `caption`, `uploaded_by`)
- `videos` (YouTube/Vimeo/uploaded video posts linked to `categories`, `authors`, `media`)
- `advertisements` (position, image/HTML, desktop/mobile URLs, `starts_at`, `ends_at`, `impressions`, `clicks`)
- `website_settings` (typed key-value JSONB configuration groups: `branding`, `appearance`, `general`, `social`, `homepage`, `seo`)
- `navigation_menus` & `navigation_items` (nested self-referencing `parent_id`, `category_id` or `custom_url`, `display_order`)
- `pages` (static CMS pages: About, Privacy, Terms, Editorial Policy, Advertise, Contact)
- `newsletter_subscribers` (`email` unique, `status`, `unsubscribe_token`)
- `post_views` (daily/session view tracking + atomic increment on `posts.view_count` for real Trending/Most-Read ranking)
- `audit_logs` (`actor_id`, `action`, `entity_type`, `entity_id`, `metadata`, `created_at`)

## 3. Technical Risks & Mitigations

| Risk | Mitigation |
| :--- | :--- |
| **Scheduled publishing on Netlify** | Serverless functions cannot run background timers. Solved via `netlify/functions/publish-scheduled.ts` (Netlify Scheduled Function, `*/5 * * * *`) calling `POST /api/cron/publish-scheduled` with `CRON_SECRET` and exponential retry. |
| **Media uploads & serverless body limits** | Netlify Functions have payload limits (~6MB). Images/videos are validated server-side and uploaded to Supabase Storage; for large videos, signed upload URLs (`createSignedUploadUrl`) allow direct browser-to-Supabase upload without routing large payloads through Netlify. |
| **Cache staleness after CMS edits** | Every admin mutation calls centralized `revalidateSiteContent()` (`revalidatePath` / `revalidateTag`) so public pages reflect edits immediately without redeploying. |
| **RLS vs Admin privileges** | Public reads use the anon key under strict RLS (`published` only). Admin mutations verify the user's session & role via `@supabase/ssr` server client and execute privileged operations safely server-side, never exposing `SUPABASE_SERVICE_ROLE_KEY`. |
| **HTML Advertisement XSS** | Custom HTML ads are sanitized with an allowlist sanitizer stripping `<script>`, event handlers (`on*`), and `javascript:` URLs. |
| **Demo / Unconfigured Env resilience** | When Supabase env vars are not yet set during local preview or CI build, the public site cleanly degrades to realistic Bengali seed data (flagged as demo fallback) while admin routes prompt for Supabase configuration. |
