import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, ChevronRight, Clock, Eye, Share2, Tag as TagIcon, User } from 'lucide-react';
import {
  getActiveAdvertisements,
  getHomepageData,
  getPostBySlug,
  getRelatedPosts,
  getWebsiteSettings,
} from '@/features/public/queries';
import { getCurrentUserProfile } from '@/lib/auth/server';
import { getSiteUrl } from '@/lib/supabase/config';
import { getServerLocale } from '@/lib/i18n/server';
import {
  formatLocalizedDate,
  formatLocalizedNumber,
  getTranslations,
  localizeCategoryName,
} from '@/lib/i18n/translations';
import { buildBreadcrumbJsonLd, buildNewsArticleJsonLd } from '@/lib/seo/structured-data';
import { sanitizeHtml } from '@/lib/utils/bangla';
import { AdSlot } from '@/components/public/AdSlot';
import { Sidebar } from '@/components/public/Sidebar';
import { NewsCard } from '@/components/public/NewsCard';
import { ArticleViewTracker } from '@/components/public/ArticleViewTracker';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [post, settings] = await Promise.all([getPostBySlug(slug), getWebsiteSettings()]);
  if (!post) return { title: 'সংবাদ পাওয়া যায়নি' };

  const siteUrl = getSiteUrl();
  const url = post.canonical_url || `${siteUrl}/news/${post.slug}`;
  const ogImage = post.og_image_url || post.featured_image_url || settings.branding.defaultOgImageUrl;

  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    keywords: post.seo_keywords?.length ? post.seo_keywords : undefined,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title: post.seo_title || post.title,
      description: post.seo_description || post.excerpt,
      publishedTime: post.published_at || post.created_at,
      modifiedTime: post.updated_at,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seo_title || post.title,
      description: post.seo_description || post.excerpt,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function ArticleDetailPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { preview } = await searchParams;

  let allowPreview = false;
  if (preview === '1') {
    const profile = await getCurrentUserProfile();
    allowPreview = Boolean(profile);
  }

  const [post, settings, ads, homeData, locale] = await Promise.all([
    getPostBySlug(slug, allowPreview),
    getWebsiteSettings(),
    getActiveAdvertisements(),
    getHomepageData(),
    getServerLocale(),
  ]);

  if (!post) notFound();

  const t = getTranslations(locale);
  const relatedPosts = await getRelatedPosts(post.id, post.primary_category_id, 4);
  const tz = settings.general.timezone || 'Asia/Dhaka';
  const siteUrl = getSiteUrl();
  const shareUrl = encodeURIComponent(`${siteUrl}/news/${post.slug}`);
  const shareTitle = encodeURIComponent(post.title);
  const catLabel = post.category
    ? localizeCategoryName(post.category.name, post.category.slug, locale)
    : null;

  const articleJsonLd = buildNewsArticleJsonLd(post, settings);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: t.common.home, url: '/' },
    ...(post.category
      ? [{ name: catLabel || post.category.name, url: `/category/${post.category.slug}` }]
      : []),
    { name: post.title, url: `/news/${post.slug}` },
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <ArticleViewTracker postId={post.id} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {allowPreview && post.status !== 'published' && (
        <div className="mb-4 px-4 py-2.5 bg-amber-100 border border-amber-300 text-amber-900 text-sm font-medium rounded-sm">
          প্রিভিউ মোড: এই সংবাদটি এখনো প্রকাশিত নয় (অবস্থা: {post.status})।
        </div>
      )}

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-gray-500 mb-4 flex-wrap">
        <Link href="/" className="hover:text-brand-red">{t.common.home}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        {post.category && (
          <>
            <Link href={`/category/${post.category.slug}`} className="hover:text-brand-red font-medium">
              {catLabel}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
          </>
        )}
        <span className="text-gray-700 truncate max-w-[260px] sm:max-w-md">{post.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Article Column */}
        <article className="lg:col-span-8 bg-white border border-gray-200 rounded-sm p-5 sm:p-8">
          {post.category && (
            <Link
              href={`/category/${post.category.slug}`}
              style={{ backgroundColor: post.category.color || '#C81E1E' }}
              className="inline-block px-2.5 py-1 text-xs font-bold text-white rounded-sm mb-3"
            >
              {catLabel}
            </Link>
          )}

          <h1 className="bengali-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-950 leading-snug">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mt-3 text-base sm:text-lg text-gray-600 bengali-body border-l-4 border-brand-red pl-4">
              {post.excerpt}
            </p>
          )}

          {/* Meta Bar */}
          <div className="mt-5 py-3 border-y border-gray-200 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-600">
            <div className="flex flex-wrap items-center gap-4">
              {post.author && (
                <Link
                  href={`/author/${post.author.slug}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-navy-900 hover:text-brand-red"
                >
                  <User className="w-4 h-4 text-gray-400" />
                  <span>{post.author.name}</span>
                </Link>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>
                  {t.public.publishedOn}: {formatLocalizedDate(post.published_at || post.created_at, locale, tz, { includeTime: true })}
                </span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-4 h-4 text-gray-400" />
                <span>{formatLocalizedNumber(post.reading_time_minutes, locale)} {t.common.minRead}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="w-4 h-4 text-gray-400" />
                <span>{formatLocalizedNumber(post.view_count, locale)} {t.common.views}</span>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Share2 className="w-3.5 h-3.5 text-gray-400" />
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2 py-1 rounded-sm bg-blue-600 text-white text-[11px] font-semibold hover:opacity-90"
              >
                Facebook
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2 py-1 rounded-sm bg-gray-900 text-white text-[11px] font-semibold hover:opacity-90"
              >
                X
              </a>
            </div>
          </div>

          <AdSlot ad={ads.article_top} />

          {/* Featured Image */}
          {post.featured_image_url && (
            <figure className="my-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.featured_image_url}
                alt={post.featured_image_alt || post.title}
                className="w-full h-auto max-h-[520px] object-cover rounded-sm border border-gray-200"
              />
              {post.featured_image_caption && (
                <figcaption className="text-xs text-gray-500 mt-2 italic">
                  {post.featured_image_caption}
                </figcaption>
              )}
            </figure>
          )}

          {/* Main Rich Text Content */}
          <div
            className="prose prose-base sm:prose-lg max-w-none bengali-body prose-headings:font-heading prose-headings:text-navy-900 prose-a:text-brand-red prose-blockquote:border-brand-red"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }}
          />

          <AdSlot ad={ads.article_inline} />

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-8 pt-5 border-t border-gray-200 flex items-center flex-wrap gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-700 mr-1">
                <TagIcon className="w-3.5 h-3.5" /> {t.public.tags}:
              </span>
              {post.tags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/tag/${tag.slug}`}
                  className="px-2.5 py-1 text-xs bg-gray-100 hover:bg-navy-900 hover:text-white text-gray-700 rounded-sm transition-colors"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}

          {/* Author Bio Box */}
          {post.author && (
            <div className="mt-8 p-5 bg-gray-50 border border-gray-200 rounded-sm flex items-start gap-4">
              {post.author.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.author.avatar_url}
                  alt={post.author.name}
                  className="w-14 h-14 rounded-full object-cover shrink-0 border border-gray-300"
                />
              ) : (
                <div className="w-14 h-14 rounded-full bg-navy-900 text-white font-bold text-lg flex items-center justify-center shrink-0">
                  {post.author.name.slice(0, 1)}
                </div>
              )}
              <div>
                <Link
                  href={`/author/${post.author.slug}`}
                  className="bengali-heading text-base font-bold text-navy-900 hover:text-brand-red"
                >
                  {post.author.name}
                </Link>
                <p className="text-xs text-brand-red font-medium">{post.author.designation}</p>
                {post.author.bio && (
                  <p className="text-sm text-gray-600 mt-1.5">{post.author.bio}</p>
                )}
              </div>
            </div>
          )}

          {/* Related News */}
          {relatedPosts.length > 0 && (
            <section className="mt-10 pt-6 border-t-2 border-navy-900">
              <h2 className="bengali-heading text-xl font-bold text-navy-900 mb-4">
                {t.public.relatedNews}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {relatedPosts.map((related) => (
                  <NewsCard key={related.id} post={related} timezone={tz} showExcerpt={false} locale={locale} />
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Right Sidebar */}
        <div className="lg:col-span-4">
          <Sidebar
            mostRead={homeData.mostRead}
            trending={homeData.trending}
            sidebarTopAd={ads.sidebar_top}
            sidebarMiddleAd={ads.sidebar_middle}
            timezone={tz}
          />
        </div>
      </div>
    </div>
  );
}
