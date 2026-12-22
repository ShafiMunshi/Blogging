# Vantage News — Production Deployment Guide (Supabase + Netlify)

Follow these 10 steps to deploy **Vantage News** to production with full database, authentication, storage, scheduled publishing, and cache revalidation.

---

## 1. Create a Supabase Project
1. Sign in to [Supabase](https://supabase.com) and click **New Project**.
2. Choose a region close to your primary readership (e.g., `ap-southeast-1` Singapore for Bangladesh).
3. Copy the **Project URL**, **Anon / Publishable Key**, and **Service Role / Secret Key** from **Project Settings → API**.

## 2. Run Database Migrations
Run the version-controlled SQL migrations in order via Supabase CLI or the Supabase SQL Editor:
1. `supabase/migrations/20261221000001_initial_schema.sql`
2. `supabase/migrations/20261221000002_rls_and_storage.sql`
3. *(Optional for initial categories, settings, pages, and authors)* `supabase/seed.sql`

Using Supabase CLI:
```bash
supabase link --project-ref <YOUR_PROJECT_REF>
supabase db push
```

## 3. Configure Supabase Storage
Migration `20261221000002_rls_and_storage.sql` automatically creates the public `media` bucket (50 MB limit, images + MP4/WebM) with strict RLS policies:
- Public `SELECT` on `media`
- Authenticated staff `INSERT`/`UPDATE`
- Admin `DELETE`

Verify the bucket exists under **Storage → Buckets → media**.

## 4. Configure Supabase Authentication
1. In Supabase Dashboard → **Authentication → Providers**, ensure **Email** is enabled.
2. Under **Authentication → URL Configuration**, set **Site URL** to your production domain (e.g., `https://vantagenews.com`) and add redirect URLs.

## 5. Create the Initial Super Admin Securely
1. In Supabase Dashboard → **Authentication → Users → Add User**, create your editorial admin account (email + strong password).
2. The `on_auth_user_created` trigger automatically creates a row in `public.profiles` with default role `author`.
3. Promote that account to `super_admin` in SQL Editor:
```sql
UPDATE public.profiles
SET role = 'super_admin', full_name = 'Chief Editor'
WHERE email = 'editor@vantagenews.com';
```

## 6. Connect Git Repository to Netlify
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. In [Netlify](https://app.netlify.com), choose **Add new site → Import an existing project** and select the repo.
3. Netlify automatically reads `netlify.toml` (`npm run build`, `.next`, `@netlify/plugin-nextjs`, and `netlify/functions`).

## 7. Configure Environment Variables in Netlify
Go to **Site Configuration → Environment Variables** and add:

| Variable | Scope | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Your Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase Anon / Publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only (Secret) | Supabase Service Role key (NEVER prefix with `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_SITE_URL` | Public | Production URL (e.g., `https://vantagenews.com`, no trailing slash) |
| `CRON_SECRET` | Server-only (Secret) | Random 64-char hex string (`openssl rand -hex 32`) used by the Netlify Scheduled Function |
| `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET` | Public | `media` |

## 8. Deploy & Verify Scheduled Publishing
1. Trigger a deploy in Netlify.
2. Confirm the Netlify Scheduled Function `publish-scheduled` appears under **Logs & Metrics → Functions** (runs every 5 minutes `*/5 * * * *`).
3. Visit `/admin/login`, sign in as your `super_admin`, upload your logo & favicon in `/admin/settings`, and publish your first article.

## 9. Configure a Custom Domain
1. Go to **Domain Management → Add a domain** in Netlify.
2. Point your DNS records to Netlify DNS (or add CNAME/A records) and enable automatic Let's Encrypt HTTPS.
3. Update `NEXT_PUBLIC_SITE_URL` and Supabase **Site URL** to match your custom domain, then redeploy.

## 10. Troubleshooting Production Issues
- **Admin login loops back to `/admin/login`**: Verify `profiles.is_active = true` and `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` match the project.
- **Media upload fails with 403**: Ensure the logged-in user has a row in `public.profiles` with `is_active = true` and the `media` bucket exists.
- **Scheduled posts not publishing**: Check Netlify Function logs for `publish-scheduled` and verify `CRON_SECRET` and `SUPABASE_SERVICE_ROLE_KEY` are set.
- **Updates not appearing immediately**: Admin mutations call `revalidatePath()` automatically; verify `@netlify/plugin-nextjs` is active in your Netlify build logs.
