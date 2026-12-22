# Senior Web Developer Workflow: Next.js + Supabase (PostgreSQL) + Netlify

A complete, battle-tested playbook for building, testing, migrating, and shipping features across **Local (Docker) → Development/Staging → Production** without breaking live users or losing data.

---

## 1. The 3-Environment Architecture

Never test features or schema changes directly against your live Production database. Senior teams run **three completely isolated environments**:

| Stage | Git Branch | Database | App Hosting | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **1. Local** | `feature/*` | **Local Docker** (`supabase start`) | `http://localhost:3000` | Fast daily coding, breaking & resetting DB freely |
| **2. Development / Staging** | `dev` | **Supabase Dev Project** (Cloud) | Netlify Branch Deploy (`dev--your-site.netlify.app`) | Integration testing, QA, stakeholder preview |
| **3. Production** | `main` | **Supabase Prod Project** (Cloud) | Netlify Production (`your-site.com`) | Live users, real data, backups & PITR enabled |

```mermaid
flowchart LR
  A["Local Machine (Docker + Next.js)"] -->|"git push feature/*"| B["Pull Request -> dev"]
  B -->|"Merge to dev"| C["Dev Supabase + Netlify Dev Branch"]
  C -->|"QA & Smoke Tests Pass"| D["Pull Request: dev -> main"]
  D -->|"Merge to main"| E["Prod Supabase + Netlify Production"]
```

---

## 2. One-Time Setup (Day 1)

### Step A — Create Two Separate Supabase Cloud Projects
1. Create **`my-app-dev`** in Supabase (for staging/testing).
2. Create **`my-app-prod`** in Supabase (for live users; enable Point-in-Time Recovery / daily backups when live).
3. Keep their keys strictly separated — **never** put Production keys in your local `.env` or Netlify's `dev` branch context.

### Step B — Set Up Local Development with Docker + Supabase CLI
Install Docker Desktop and the Supabase CLI:
```bash
brew install supabase/tap/supabase   # macOS
supabase --version
```

Initialize and start your local Supabase stack (PostgreSQL + Auth + Storage + Studio + Inbucket email tester — all inside Docker):
```bash
supabase init     # Skip if supabase/ folder already exists
supabase start    # Spins up local Docker containers
```

`supabase start` prints your local credentials:
- **API URL:** `http://127.0.0.1:54321`
- **Studio UI:** `http://127.0.0.1:54323` (local Supabase dashboard!)
- **DB URL:** `postgresql://postgres:postgres@127.0.0.1:54322/postgres`
- **Anon Key & Service Role Key:** put these in `.env.local` (which is gitignored).

### Step C — Configure Netlify Branch Environments
In **Netlify → Site configuration → Build & deploy → Branches**:
- **Production branch:** `main`
- **Branch deploys:** add `dev`

In **Netlify → Environment variables**, set **different values per deploy context**:
- **Production context (`main`):** `my-app-prod` Supabase URL & keys, production `NEXT_PUBLIC_SITE_URL`
- **Branch deploy (`dev`) & Deploy Previews:** `my-app-dev` Supabase URL & keys, dev URL

---

## 3. Day-to-Day Feature Development Flow (Step by Step)

This is the exact loop a senior developer follows for every single feature:

### Step 1: Create a Clean Feature Branch from `dev`
```bash
git checkout dev
git pull origin dev
git checkout -b feature/add-bookmarks
```

### Step 2: Start Local Docker DB & Next.js
```bash
supabase start
npm run dev
```

### Step 3: Make Database Changes ONLY via Versioned Migrations
**Golden Rule:** Never click around in the Production Supabase Table Editor to add tables or columns. Every schema change must live as a timestamped SQL file inside `supabase/migrations/`.

#### Option 1 — Write SQL Migration Manually (Recommended for clarity & control)
```bash
supabase migration new add_bookmarks_table
# Creates: supabase/migrations/20261223120000_add_bookmarks_table.sql
```
Write idempotent, well-commented SQL inside that file (tables, indexes, RLS policies, triggers).

#### Option 2 — Use Local Studio UI, Then Auto-Generate the SQL Migration
1. Make your schema change in Local Studio (`http://127.0.0.1:54323`).
2. Generate the exact SQL diff into a migration file:
   ```bash
   supabase db diff -f add_bookmarks_table
   ```
3. Always open and review the generated SQL file!

### Step 4: Test Migrations from Scratch Locally
Reset your local Docker DB to verify that **all migrations from #1 to the latest** plus `supabase/seed.sql` apply cleanly without errors:
```bash
supabase db reset
```
If `supabase db reset` fails locally, you caught the bug **before** it ever touched Dev or Production.

### Step 5: Regenerate TypeScript Types from Your Local Schema
Keep your Next.js code 100% type-safe with your database:
```bash
supabase gen types typescript --local > src/types/supabase.ts
```

### Step 6: Build the Next.js Feature & Run Quality Gates
Before opening a Pull Request, run every check locally:
```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

### Step 7: Ship to the `dev` Branch (Staging)
1. Commit your code + `supabase/migrations/*.sql`:
   ```bash
   git add .
   git commit -m "feat: add user bookmarks with RLS"
   git push -u origin feature/add-bookmarks
   ```
2. Open a Pull Request into **`dev`** and merge it.
3. Apply the migration to **Supabase Dev** (automated via CI, or manually via CLI):
   ```bash
   supabase link --project-ref <DEV_PROJECT_REF>
   supabase db push
   ```
4. Netlify automatically deploys `dev` to `https://dev--your-site.netlify.app`.
5. **QA Test on Dev:** test auth, RLS permissions, CRUD flows, mobile responsiveness, and browser console/network logs.

### Step 8: Promote `dev` → `main` (Production)
Once `dev` is verified with zero bugs:
1. Open a Pull Request from `dev` → `main`.
2. **Back up / check Production** (especially before big migrations).
3. Merge `dev` → `main`.
4. Push migrations to **Supabase Production** (CI/CD runs `supabase db push` on `main`, or run manually):
   ```bash
   supabase link --project-ref <PROD_PROJECT_REF>
   supabase db push
   ```
5. Netlify builds and deploys `main` to your live production domain.
6. Run a quick production smoke test (homepage, login, create/read item, check Netlify function logs & Supabase logs).

---

## 4. Handling Major / Breaking Database Migrations Without Downtime

This is what separates junior deploys from senior engineering.

### Why Big Migrations Break Production
During a deploy, there is a window where **old Next.js code** is still serving traffic while the **new database schema** is already live (or vice versa). If you immediately `ALTER TABLE ... RENAME COLUMN` or `DROP COLUMN`, live users immediately get HTTP 500 errors!

### The Solution: The **Expand → Migrate → Contract** Pattern

Suppose you want to **rename** `posts.summary` → `posts.excerpt`, or **change a column type**, or **split a table**. Do it in **3 safe, backward-compatible releases**:

#### Phase 1 — EXPAND (Additive Only, 100% Safe)
- Add the new column/table **without** removing or breaking the old one:
  ```sql
  -- Migration 1: Expand
  ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS excerpt TEXT;
  ```
- Deploy Next.js code that **writes to BOTH** `summary` and `excerpt`, and reads `excerpt ?? summary`.
- Zero downtime! Old code and new code both work.

#### Phase 2 — BACKFILL (Populate Existing Rows Safely)
- Backfill old rows in batches (for very large tables, batch by ID so you don't lock the table):
  ```sql
  -- Migration 2: Backfill
  UPDATE public.posts
  SET excerpt = summary
  WHERE excerpt IS NULL AND summary IS NOT NULL;
  ```
- Verify in SQL that 0 rows have `excerpt IS NULL` where `summary IS NOT NULL`.
- Add constraints safely **without blocking reads/writes** using `NOT VALID` + `VALIDATE CONSTRAINT`:
  ```sql
  ALTER TABLE public.posts
    ADD CONSTRAINT posts_excerpt_not_null CHECK (excerpt IS NOT NULL) NOT VALID;
  ALTER TABLE public.posts
    VALIDATE CONSTRAINT posts_excerpt_not_null;
  ```
- Create indexes without locking tables using `CONCURRENTLY` (run outside a transaction block when needed):
  ```sql
  CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_posts_published_at
    ON public.posts (published_at DESC);
  ```

#### Phase 3 — CONTRACT (Clean Up in a Later Release)
- Deploy Next.js code that only reads/writes `excerpt`.
- Once verified in production (e.g., 24 hours later), drop the old column in a final migration:
  ```sql
  -- Migration 3: Contract
  ALTER TABLE public.posts DROP COLUMN IF EXISTS summary;
  ```

### Postgres Migration Safety Rules to Always Follow
1. **Never edit an already-applied migration file.** Always create a *new* migration file to fix or evolve a schema.
2. **Every migration must be forward-only and idempotent where possible** (`IF NOT EXISTS`, `IF EXISTS`).
3. **Always pair new tables with RLS policies in the same migration** — never leave a public table unprotected even for 1 minute.
4. **Test migrations on a copy of real-shaped data** (in `dev` or local Docker) before running on `prod`.
5. **Never lock huge tables during peak traffic** — avoid `ALTER TABLE ... ADD COLUMN x TEXT NOT NULL DEFAULT ...` on older Postgres versions or heavy table rewrites; use `ADD COLUMN` nullable → backfill → `NOT VALID` constraint → `VALIDATE`.
6. **Deploy order matters:**
   - **Additive changes (Phase 1):** Push DB migration **first**, then deploy Next.js app.
   - **Destructive changes (Phase 3):** Deploy Next.js app **first** (so it stops referencing the old column), then push DB migration.

---

## 5. Automating Migrations with GitHub Actions (CI/CD)

Instead of manually running `supabase link` and `supabase db push` from your laptop (where it's easy to accidentally push to the wrong project!), let GitHub Actions do it automatically:

Create `.github/workflows/supabase-migrations.yml`:
```yaml
name: Deploy Supabase Migrations

on:
  push:
    branches: [dev, main]
    paths:
      - 'supabase/migrations/**'

jobs:
  migrate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: supabase/setup-cli@v1
        with:
          version: latest

      - name: Push migrations to Dev
        if: github.ref == 'refs/heads/dev'
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
          SUPABASE_DB_PASSWORD: ${{ secrets.DEV_DB_PASSWORD }}
          SUPABASE_PROJECT_ID: ${{ secrets.DEV_PROJECT_REF }}
        run: |
          supabase link --project-ref "$SUPABASE_PROJECT_ID"
          supabase db push

      - name: Push migrations to Production
        if: github.ref == 'refs/heads/main'
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
          SUPABASE_DB_PASSWORD: ${{ secrets.PROD_DB_PASSWORD }}
          SUPABASE_PROJECT_ID: ${{ secrets.PROD_PROJECT_REF }}
        run: |
          supabase link --project-ref "$SUPABASE_PROJECT_ID"
          supabase db push
```

Now your laptop **never** needs Production DB passwords!

---

## 6. Supabase CLI vs. Prisma / Drizzle (Which Migration Tool Is Best?)

| Tool | Best For | Pros | Cons |
| :--- | :--- | :--- | :--- |
| **Supabase CLI (Raw SQL)** *(Recommended for Supabase)* | Full Supabase apps (Auth + RLS + Triggers + Storage) | Native support for RLS policies, Postgres functions, triggers, storage buckets, extensions, `supabase db diff` & `supabase db reset` | You write/review plain SQL |
| **Drizzle Kit** | TypeScript-heavy Postgres apps | Great TypeScript schema inference + SQL migrations | RLS policies & Supabase triggers still need custom SQL |
| **Prisma Migrate** | Traditional Node/Postgres apps without Supabase RLS | Familiar ORM syntax | Extra connection pooling complexity (`pgBouncer`), awkward with Supabase Auth/RLS |

**Rule of thumb:** If your app is backed by **Supabase**, use **Supabase CLI SQL migrations** (`supabase/migrations/`) as your single source of truth. If you later move to standalone Postgres (AWS RDS, Neon, Fly.io), those exact `.sql` files still work anywhere!

---

## 7. Quick Rollback Plan (If Something Goes Wrong in Production)

1. **App bug (code issue):** In Netlify → **Deploys**, click the previous working deploy → **Publish deploy** (instant 5-second rollback!).
2. **Bad additive migration:** Because Phase 1 only *added* columns/tables, rolling back the Next.js app in Netlify immediately restores service without touching the DB.
3. **Severe data corruption:** Use Supabase **Backups / Point-in-Time Recovery (PITR)** to restore to the exact minute before the incident.

---

## 8. Senior Developer Pre-Production Checklist

Before merging `dev` → `main`:
- [ ] All schema changes are in `supabase/migrations/` (nothing changed only in the dashboard UI).
- [ ] `supabase db reset` passes cleanly on local Docker from scratch.
- [ ] Every new table has `ENABLE ROW LEVEL SECURITY` + explicit `SELECT/INSERT/UPDATE/DELETE` policies.
- [ ] Any breaking schema change follows **Expand → Backfill → Contract**.
- [ ] `npm run typecheck && npm run lint && npm run test && npm run build` all pass with 0 errors.
- [ ] No private keys (`SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`) are referenced in `'use client'` files or committed to Git.
- [ ] Feature has been QA-tested on the live **Dev** Netlify URL with the **Dev** Supabase database.
- [ ] Production environment variables in Netlify are up to date (including any new env vars added in this release).
