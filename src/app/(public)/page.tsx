import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getHomepageData } from '@/features/public/queries';
import { getServerLocale } from '@/lib/i18n/server';
import { getTranslations, localizeCategoryName } from '@/lib/i18n/translations';
import { buildNewsOrganizationJsonLd } from '@/lib/seo/structured-data';
import { BreakingTicker } from '@/components/public/BreakingTicker';
import { AdSlot } from '@/components/public/AdSlot';
import { HeroSection } from '@/components/public/HeroSection';
import { NewsCard } from '@/components/public/NewsCard';
import { Sidebar } from '@/components/public/Sidebar';
import { VideoSection } from '@/components/public/VideoSection';

export default async function HomePage() {
  const [data, locale] = await Promise.all([getHomepageData(), getServerLocale()]);
  const t = getTranslations(locale);
  const tz = data.settings.general.timezone || 'Asia/Dhaka';
  const orgJsonLd = buildNewsOrganizationJsonLd(data.settings);

  const breakingLabel =
    locale === 'en' ? t.public.breakingNews : data.settings.homepage.breakingTickerLabel || t.public.breakingNews;
  const videoTitle =
    locale === 'en' ? t.public.videoNews : data.settings.homepage.videoSectionTitle || t.public.videoNews;
  const editorsChoiceTitle =
    locale === 'en' ? t.public.editorsChoice : data.settings.homepage.editorsChoiceTitle || t.public.editorsChoice;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* Breaking News Ticker */}
      <BreakingTicker
        posts={data.breakingNews}
        label={breakingLabel}
        enabled={data.settings.homepage.breakingTickerEnabled}
      />

      {/* Header Advertisement Slot */}
      <div className="max-w-7xl mx-auto px-4">
        <AdSlot ad={data.ads.header_below_ticker} />
      </div>

      {/* Hero Section (Admin-curated main & secondary featured stories) */}
      <HeroSection
        heroMain={data.heroMain}
        heroSecondary={data.heroSecondary}
        timezone={tz}
        locale={locale}
      />

      {/* Secondary Wide Advertisement */}
      <div className="max-w-7xl mx-auto px-4">
        <AdSlot ad={data.ads.homepage_below_hero} />
      </div>

      {/* Latest News Grid + Right Sidebar */}
      <section className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left 8 Columns: Latest News */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between pb-2.5 mb-5 border-b-2 border-brand-red">
              <h2 className="bengali-heading text-xl font-bold text-navy-900">{t.public.latestNews}</h2>
              <Link
                href="/search?q="
                className="text-xs font-semibold text-brand-red hover:underline inline-flex items-center gap-1"
              >
                <span>{t.common.allNews}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {data.latestPosts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {data.latestPosts.slice(0, 9).map((post) => (
                  <NewsCard key={post.id} post={post} timezone={tz} locale={locale} />
                ))}
              </div>
            ) : (
              <div className="bg-white border border-gray-200 p-10 text-center text-sm text-gray-500">
                {t.public.noPublishedPosts}
              </div>
            )}
          </div>

          {/* Right 4 Columns: Sidebar */}
          <div className="lg:col-span-4">
            <Sidebar
              mostRead={data.mostRead}
              trending={data.trending}
              sidebarTopAd={data.ads.sidebar_top}
              sidebarMiddleAd={data.ads.sidebar_middle}
              timezone={tz}
            />
          </div>
        </div>
      </section>

      {/* Category-Based News Sections */}
      {data.homepageCategories.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 space-y-10 py-4">
          {data.homepageCategories.map(({ category, posts }) => (
            <section key={category.id}>
              <div
                style={{ borderBottomColor: category.color || '#C81E1E' }}
                className="flex items-center justify-between pb-2.5 mb-5 border-b-2"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    style={{ backgroundColor: category.color || '#C81E1E' }}
                    className="w-2.5 h-6 rounded-sm inline-block"
                  />
                  <h2 className="bengali-heading text-xl font-bold text-navy-900">
                    {localizeCategoryName(category.name, category.slug, locale)}
                  </h2>
                </div>
                <Link
                  href={`/category/${category.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:text-brand-red transition-colors"
                >
                  <span>{t.common.viewAll}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {posts.map((post) => (
                  <NewsCard key={post.id} post={post} timezone={tz} showExcerpt={false} locale={locale} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Dark Navy Video News Showcase */}
      {data.settings.homepage.showVideoSection && (
        <VideoSection
          videos={data.videos}
          title={videoTitle}
          timezone={tz}
          locale={locale}
        />
      )}

      {/* Editor's Choice Section */}
      {data.settings.homepage.showEditorsChoice && data.editorsChoice.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between pb-2.5 mb-5 border-b-2 border-navy-900">
            <h2 className="bengali-heading text-xl font-bold text-navy-900">
              {editorsChoiceTitle}
            </h2>
            <span className="text-xs font-semibold uppercase tracking-wider text-brand-red">
              {t.public.editorsChoice}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {data.editorsChoice.map((post) => (
              <NewsCard key={post.id} post={post} timezone={tz} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {/* Footer Top Advertisement */}
      <div className="max-w-7xl mx-auto px-4 pb-6">
        <AdSlot ad={data.ads.footer_top} />
      </div>
    </>
  );
}
