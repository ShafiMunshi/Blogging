# Vantage News — Agent Skills & Engineering Playbook

Reusable engineering skills, architectural conventions, and operational standards for building and maintaining **Vantage News** (and future production Bengali/multilingual news portals on Next.js App Router + Supabase + Netlify).

---

## 1. Architecture & Stack Skill

- **Framework**: Next.js (App Router, React Server Components by default, Server Actions + Route Handlers for mutations).
- **Language**: TypeScript (`strict: true`).
- **Styling**: Tailwind CSS + shadcn/ui-style accessible primitives (`@radix-ui/*`, `class-variance-authority`, `clsx`, `tailwind-merge`) + `lucide-react`.
- **Database & Storage**: Supabase PostgreSQL + Supabase Auth (`@supabase/ssr`) + Supabase Storage (`media` bucket).
- **Rich Text**: TipTap (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-underline`, `@tiptap/extension-link`, `@tiptap/extension-image`, `@tiptap/extension-table`, `@tiptap/extension-text-align`, `@tiptap/extension-youtube`) with full Bengali Unicode preservation.
- **Validation**: Zod schemas shared across API routes, Server Actions, and forms.
- **Deployment**: Netlify (`@netlify/plugin-nextjs`) with `netlify.toml` and Netlify Scheduled Functions for scheduled publishing.

### Golden Rules
1. **No hardcoded production content or branding**: Logos, favicons, menus, categories, ads, homepage layout, and footer content always come from PostgreSQL (`website_settings`, `navigation_menus`, `categories`, etc.) with safe fallback defaults only when the database is unconfigured.
2. **Server-first security**: Never trust client-side role checks. Every admin route, Server Action, and API handler verifies the Supabase session and enforces RBAC (`super_admin`, `admin`, `editor`, `author`) server-side, backed by PostgreSQL Row Level Security (RLS).
3. **Never expose `SUPABASE_SERVICE_ROLE_KEY`** to client components or `NEXT_PUBLIC_*` variables.
4. **Independent publication dates**: Maintain `created_at`, `updated_at`, `published_at`, and `scheduled_at` separately in UTC. Display using the configured site timezone (`Asia/Dhaka` by default) and Bengali/English locale formatting.
5. **On-demand cache invalidation**: Every CMS mutation calls `revalidatePath` / `revalidateTag` for affected public pages (`/`, `/news/[slug]`, `/category/[slug]`, `/videos`, `/sitemap.xml`, etc.) so updates appear immediately without redeployment.

---

## 2. Database & Migration Skill

- All tables use `uuid` primary keys (`gen_random_uuid()`).
- Use soft deletes (`deleted_at timestamptz`) on `posts` and `videos` so deleted articles can be restored.
- Protect referential integrity: prevent deleting categories in use unless reassigned via a transactional reassignment flow.
- Keep binary files out of PostgreSQL: upload to Supabase Storage under structured paths (`images/YYYY/MM/`, `videos/YYYY/MM/`, `branding/`, `authors/`) and store metadata in the `media` table.
- Enable RLS on every table. Public anon role may only `SELECT` published content (`status = 'published' AND deleted_at IS NULL AND published_at <= now()`) and public settings.
- Record all sensitive administrative actions in `audit_logs`.

---

## 3. Bengali Typography & Localization Skill

- Load **Noto Sans Bengali** and **Hind Siliguri** via `next/font/google` with `display: 'swap'` and CSS variables `--font-noto-bengali` and `--font-hind-siliguri`.
- Use generous line-height (`1.6`–`1.8` for body, `1.3`–`1.45` for Bengali headlines) to prevent diacritic (`কার`, `ফলা`, `রেফ`) clipping.
- Support Bengali numerals (`০-৯`), Bengali Gregorian dates (e.g., `২১ ডিসেম্বর ২০২৬`), and optional English dates.
- Ensure slug generation handles both Latin and Bengali Unicode cleanly (transliterating or preserving URL-safe Bengali slugs with collision detection).
- Support mixed Bengali/English content without layout shifts.

---

## 4. Newspaper Design System Skill

- **Palette**:
  - Primary Navy: `#0F1E36` / `#132643` (top bar, nav bar, video section, newsletter, footer)
  - Accent Red: `#C81E1E` / `#DC2626` (breaking news badge, category labels, section dividers, active indicators)
  - Canvas: `#F8F9FA` off-white page surface, `#FFFFFF` crisp card/header surface
  - Ink: `#111827` primary text, `#4B5563` secondary text, `#E5E7EB` hairline borders
- **Public Editorial Aesthetic**: Sharp, authoritative newspaper grids, 16:9 / 3:2 cropped thumbnails (`object-cover`), hairline dividers, restrained hover states, zero SaaS-dashboard bloat.
- **Admin CMS Aesthetic**: Distinct operational UI with collapsible sidebar, clean top bar, searchable/filterable data tables, confirmation dialogs, toast feedback, loading/empty/error states.

---

## 5. SEO & Google News Skill

- Dynamic `generateMetadata()` on every public route (title, description, canonical URL, Open Graph, Twitter Card).
- JSON-LD structured data:
  - `NewsArticle` schema on `/news/[slug]` (headline, image, datePublished, dateModified, author, publisher).
  - `BreadcrumbList` schema on article and category pages.
  - `VideoObject` schema on `/videos/[slug]`.
  - `NewsMediaOrganization` schema on homepage.
- Dynamic `/sitemap.xml` and `/robots.txt` excluding drafts, scheduled posts, trashed posts, and `/admin/*`.

---

## 6. Scheduled Publishing on Netlify Skill

- Netlify serverless functions are ephemeral—never rely on `setInterval` or in-memory timers.
- Implement a secured endpoint `POST /api/cron/publish-scheduled` authenticated via `CRON_SECRET` header (`Authorization: Bearer <CRON_SECRET>`).
- Pair it with a Netlify Scheduled Function (`netlify/functions/publish-scheduled.ts`, running every 5 minutes `*/5 * * * *`) that invokes the endpoint with retry logic, publishes all `status = 'scheduled' AND scheduled_at <= now()` posts, writes audit logs, and triggers Next.js cache revalidation.

---

## 7. Security & Input Hygiene Skill

- Sanitize any custom HTML advertisements using a strict allowlist sanitizer before rendering.
- Validate MIME type, extension, and file size server-side before uploading to Supabase Storage.
- Rate-limit / deduplicate newsletter signups and contact form submissions; validate emails strictly and support token-based unsubscribe.
- Never leak draft/unpublished/deleted articles via search, RSS, sitemap, related posts, or public APIs.

---

## 8. QA & Verification Checklist Skill

Before marking any milestone complete:
1. Run `npm run typecheck` (`tsc --noEmit`).
2. Run `npm run lint`.
3. Run `npm run test` (Vitest unit & integration tests).
4. Run `npm run build` (full Next.js production build).
5. Verify E2E flows with Playwright (`npm run test:e2e`) when running against a live dev/staging server.
