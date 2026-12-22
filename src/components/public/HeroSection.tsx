import Link from 'next/link';
import { ArrowRight, Calendar, User } from 'lucide-react';
import type { Post } from '@/types/database';
import type { Locale } from '@/lib/i18n/config';
import {
  formatLocalizedDate,
  getTranslations,
  localizeCategoryName,
} from '@/lib/i18n/translations';
import { NewsCard } from '@/components/public/NewsCard';

interface HeroSectionProps {
  heroMain: Post | null;
  heroSecondary: Post[];
  timezone?: string;
  locale?: Locale;
}

export function HeroSection({
  heroMain,
  heroSecondary,
  timezone = 'Asia/Dhaka',
  locale = 'en',
}: HeroSectionProps) {
  if (!heroMain && heroSecondary.length === 0) return null;
  const t = getTranslations(locale);

  return (
    <section className="max-w-7xl mx-auto px-4 pt-6 pb-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Main Featured Story */}
        <div className="lg:col-span-8">
          {heroMain ? (
            <article className="group relative rounded-sm overflow-hidden bg-navy-900 min-h-[380px] sm:min-h-[460px] flex flex-col justify-end border border-gray-200">
              {heroMain.featured_image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={heroMain.featured_image_url}
                  alt={heroMain.featured_image_alt || heroMain.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/60 to-transparent" />

              <div className="relative z-10 p-5 sm:p-8 text-white">
                {heroMain.category && (
                  <Link
                    href={`/category/${heroMain.category.slug}`}
                    style={{ backgroundColor: heroMain.category.color || '#C81E1E' }}
                    className="inline-block px-2.5 py-1 text-xs font-bold rounded-sm mb-3 hover:opacity-90"
                  >
                    {localizeCategoryName(heroMain.category.name, heroMain.category.slug, locale)}
                  </Link>
                )}

                <h1 className="bengali-heading text-2xl sm:text-3xl lg:text-[34px] font-bold text-white leading-snug">
                  <Link href={`/news/${heroMain.slug}`} className="hover:underline">
                    {heroMain.title}
                  </Link>
                </h1>

                {heroMain.excerpt && (
                  <p className="mt-3 text-sm sm:text-base text-gray-200 line-clamp-2 max-w-2xl">
                    {heroMain.excerpt}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-300 pt-3 border-t border-white/15">
                  <div className="flex items-center gap-4">
                    {heroMain.author && (
                      <Link
                        href={`/author/${heroMain.author.slug}`}
                        className="inline-flex items-center gap-1.5 hover:text-white"
                      >
                        <User className="w-3.5 h-3.5" />
                        <span>{heroMain.author.name}</span>
                      </Link>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatLocalizedDate(heroMain.published_at || heroMain.created_at, locale, timezone)}
                    </span>
                  </div>

                  <Link
                    href={`/news/${heroMain.slug}`}
                    className="inline-flex items-center gap-1 text-white font-semibold hover:text-red-300"
                  >
                    <span>{t.common.readMore}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ) : (
            <div className="border border-dashed border-gray-300 bg-white p-10 text-center text-sm text-gray-500">
              {t.public.noPublishedPosts}
            </div>
          )}
        </div>

        {/* Right: Secondary Featured List */}
        <div className="lg:col-span-4 bg-white border border-gray-200 rounded-sm p-4 flex flex-col">
          <div className="flex items-center justify-between pb-2.5 mb-1 border-b-2 border-brand-red">
            <h2 className="bengali-heading text-base font-bold text-navy-900">{t.public.topStories}</h2>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-brand-red">
              {t.public.featuredStory}
            </span>
          </div>

          <div className="flex-1 divide-y divide-gray-200">
            {heroSecondary.length > 0 ? (
              heroSecondary.map((post) => (
                <NewsCard key={post.id} post={post} timezone={timezone} variant="compact" locale={locale} />
              ))
            ) : (
              <p className="py-8 text-center text-xs text-gray-500">
                {t.public.noPublishedPosts}
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
