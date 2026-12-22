import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { getWebsiteSettings, searchPublishedPosts } from '@/features/public/queries';
import { getServerLocale } from '@/lib/i18n/server';
import { formatLocalizedNumber, getTranslations } from '@/lib/i18n/translations';
import { NewsCard } from '@/components/public/NewsCard';

export const metadata: Metadata = {
  title: 'Search News',
  description: 'Search news articles',
};

interface Props {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = '', page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const pageSize = 12;

  const [{ posts, total }, settings, locale] = await Promise.all([
    searchPublishedPosts(q, page, pageSize),
    getWebsiteSettings(),
    getServerLocale(),
  ]);

  const t = getTranslations(locale);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const tz = settings.general.timezone || 'Asia/Dhaka';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-white border border-gray-200 rounded-sm p-6 mb-8">
        <h1 className="bengali-heading text-2xl font-bold text-navy-900 mb-4">{t.public.searchTitle}</h1>
        <form action="/search" method="GET" className="flex gap-2 max-w-2xl">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={t.common.searchPlaceholder}
            className="flex-1 h-11 px-4 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
          />
          <button
            type="submit"
            className="h-11 px-6 bg-brand-red hover:bg-brand-redHover text-white font-semibold text-sm rounded-sm inline-flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>{t.common.searchButton}</span>
          </button>
        </form>
        {q && (
          <p className="text-xs text-gray-500 mt-3">
            {t.public.searchResultsFor} &ldquo;{q}&rdquo; — {formatLocalizedNumber(total, locale)} {t.public.articlesFound}
          </p>
        )}
      </div>

      {q ? (
        posts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <NewsCard key={post.id} post={post} timezone={tz} locale={locale} />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                {page > 1 && (
                  <Link
                    href={`/search?q=${encodeURIComponent(q)}&page=${page - 1}`}
                    className="px-4 py-2 text-sm border border-gray-300 bg-white rounded-sm"
                  >
                    {locale === 'bn' ? 'পূর্ববর্তী' : 'Previous'}
                  </Link>
                )}
                <span className="px-3 py-2 text-sm text-gray-600">
                  {locale === 'bn' ? 'পৃষ্ঠা' : 'Page'} {formatLocalizedNumber(page, locale)} / {formatLocalizedNumber(totalPages, locale)}
                </span>
                {page < totalPages && (
                  <Link
                    href={`/search?q=${encodeURIComponent(q)}&page=${page + 1}`}
                    className="px-4 py-2 text-sm border border-gray-300 bg-white rounded-sm"
                  >
                    {locale === 'bn' ? 'পরবর্তী' : 'Next'}
                  </Link>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="bg-white border border-gray-200 p-12 text-center text-sm text-gray-500">
            {t.common.noResults}
          </div>
        )
      ) : (
        <div className="bg-white border border-gray-200 p-12 text-center text-sm text-gray-500">
          {t.public.searchPrompt}
        </div>
      )}
    </div>
  );
}
