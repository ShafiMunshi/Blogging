# Vantage News — Feature Specification & Reusable Catalog

This document catalogs every feature of **Vantage News** so teams and agents can reuse, extend, or audit modules consistently.

---

## 1. Public News Portal Features

| Module | Route / Area | Key Capabilities |
| :--- | :--- | :--- |
| **Top Information Bar** | Global Header | Live Bengali date + optional English date (timezone-aware), social links, contact link, admin shortcut. Fully DB-driven. |
| **Main Header** | Global Header | Dynamic desktop/mobile/light/dark logo, custom favicon, site title & Bengali tagline, expandable search bar. |
| **Navigation Menu** | Global Header | DB-managed nested menu, drag-and-drop ordering, enable/disable toggle, active category highlighting, mobile drawer. |
| **Breaking News Ticker** | Below Nav | Red `ব্রেকিং নিউজ` badge, smooth horizontal marquee, auto-pulls published breaking news + manual priority order, admin toggle. |
| **Advertisement Slots** | Top, Hero-below, Sidebar, In-Article, Footer | Image or sanitized HTML ads, desktop/mobile variants, destination URL, start/end scheduling, active toggle, impression/click tracking. |
| **Homepage Hero** | `/` | 2-column layout: Left main featured story (admin-selected, dark gradient overlay, category badge, headline, excerpt, date, author) + Right secondary featured list (admin-selected). |
| **Latest News Grid** | `/` | Responsive 3/2/1-col grid with thumbnail, category badge, headline, excerpt, Bengali date, author, reading time, pagination / load-more. |
| **Right Sidebar** | `/` & Articles | Sidebar ad widget, Most-Read (view-count ranked), Trending (recent velocity), Popular, and Editor's Picks — all real DB queries. |
| **Category Sections** | `/` | Admin-ordered category blocks (e.g., বাংলাদেশ, আন্তর্জাতিক, অর্থনীতি ও ব্যবসা, প্রযুক্তি, খেলাধুলা, বিনোদন) with accent bars and "সব দেখুন" link. |
| **Video News Section** | `/`, `/videos`, `/videos/[slug]` | Dark navy showcase supporting YouTube, Vimeo, and uploaded videos with custom thumbnails, category badges, and accessible video player. |
| **Editor's Choice** | `/` | Configurable horizontal grid with admin-selected articles, custom title, count, ordering, and visibility toggle. |
| **Newsletter Subscription** | Global Footer Band | Dark navy signup band, email validation, duplicate detection, confirmation feedback, unsubscribe token endpoint (`/api/newsletter/unsubscribe`). |
| **Footer** | Global Footer | Dark navy footer with footer logo, tagline, about text, useful links, key categories, contact info, social links, copyright, legal pages. |
| **Article Detail** | `/news/[slug]` | Rich-text content, featured image + caption, author card, reading time, view counter, tags, social share, related news, JSON-LD `NewsArticle` + `BreadcrumbList`. |
| **Category / Tag / Author / Search** | `/category/[slug]`, `/tag/[slug]`, `/author/[slug]`, `/search` | Paginated listings, category accent headers, author bio + social links, full-text search across published articles. |
| **Static Pages & Contact** | `/page/[slug]`, `/contact` | CMS-managed About, Privacy, Terms, Editorial Policy, Advertise With Us, plus functional Contact page. |

---

## 2. Admin CMS Modules (`/admin`)

1. **Dashboard (`/admin`)**: Real-time counts (published, drafts, scheduled, categories, authors, videos, subscribers, total views) + recent articles + quick actions.
2. **Post Management (`/admin/posts`, `/new`, `/[id]/edit`)**: Full CRUD, soft-delete & restore, status workflow (`draft`, `scheduled`, `published`, `archived`), independent `published_at` & `scheduled_at` date/time pickers, TipTap rich-text editor (headings, lists, blockquote, links, images + captions, YouTube embed, tables, alignment, undo/redo), featured/breaking/editor's-choice flags, category/tag/author assignment, slug editor, SEO metadata, live preview.
3. **Category Management (`/admin/categories`)**: CRUD, slug, description, image, accent color, ordering, active & homepage visibility flags, safe reassignment before deletion.
4. **Author Management (`/admin/authors`)**: CRUD, profile avatar, bio, designation, social links, active toggle.
5. **Media Library (`/admin/media`)**: Upload images & videos to Supabase Storage, browse/search/filter by type, preview, edit alt text & caption, copy URL, delete unused media safely.
6. **Video Management (`/admin/videos`)**: CRUD for YouTube/Vimeo/uploaded videos, thumbnail upload, category, publication date, publish & feature toggles.
7. **Advertisement Management (`/admin/advertisements`)**: CRUD across all ad positions, desktop/mobile image or sanitized HTML, schedule window, active toggle, impression/click stats.
8. **Navigation Menu Manager (`/admin/menus`)**: Visual drag-and-drop ordering, nested submenu support, category or custom URL linking, enable/disable toggle.
9. **Website Settings (`/admin/settings`)**: Tabbed configuration for Branding (logos, favicon, OG image), Appearance (colors, fonts), General (language, timezone, date format, contact, copyright), Social URLs, Homepage layout (hero, secondary featured, category order, video/editor's choice/sidebar), and SEO defaults.
10. **Static Pages (`/admin/pages`)**: TipTap rich-text CRUD for About, Contact, Privacy Policy, Terms, Editorial Policy, Advertise With Us.
11. **Newsletter Management (`/admin/newsletter`)**: Search/filter subscribers, status management, remove/unsubscribe, one-click CSV export.
12. **User & Role Management (`/admin/users`)**: Manage `super_admin`, `admin`, `editor`, `author` roles with server-side RBAC enforcement.
13. **Audit Logs (`/admin/audit-logs`)**: Immutable log of publishes, deletes, role updates, and settings changes.
