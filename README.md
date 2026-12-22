# ভ্যান্টেজ নিউজ (Vantage News)

Production-ready Bengali News Portal & Full Editorial CMS built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **TipTap**, **Supabase (PostgreSQL + Auth + Storage + RLS)**, and **Netlify**.

## Features

- **Public Newspaper Portal**: Top info bar (live Bengali + English date), dynamic logo/favicon header, nested navigation menu, breaking news ticker, curated 2-column hero section, latest news grid, database-ranked Most-Read/Trending/Popular sidebar, admin-ordered category sections, dark navy video news showcase (YouTube/Vimeo/Uploaded), editor's choice, newsletter subscription with unsubscribe tokens, advertisement slots with tracking, and dynamic dark footer.
- **Complete Admin CMS (`/admin`)**:
  - Real-time Dashboard Overview
  - Full Article CRUD with TipTap Rich-Text Editor, soft-delete/restore, live preview, independent publication date & scheduled publication
  - Categories (with safe reassignment on delete), Authors, Media Library (Supabase Storage), Videos, Advertisements, Drag-and-Drop Menu Manager, Static Pages, Newsletter (+ CSV Export), Tabbed Website Settings, RBAC User Management (`super_admin`, `admin`, `editor`, `author`), and Immutable Audit Logs.
- **SEO & Google News Ready**: Dynamic metadata, `NewsArticle`, `BreadcrumbList`, `VideoObject`, `NewsMediaOrganization` JSON-LD, `/sitemap.xml`, and `/robots.txt`.
- **Reusable Agent Docs**: See [.agents/skills.md](.agents/skills.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/FEATURES.md](docs/FEATURES.md), and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Quick Start (Local Development)

```bash
cp .env.example .env.local
# Fill in your Supabase credentials in .env.local
npm install
npm run dev
```

## Scripts

```bash
npm run dev        # Start development server
npm run build      # Production build
npm run typecheck  # Strict TypeScript check
npm run lint       # ESLint
npm run test       # Vitest unit & integration tests
npm run test:e2e   # Playwright E2E tests
```
