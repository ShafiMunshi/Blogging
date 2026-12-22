import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategoryWithPosts, getWebsiteSettings } from '@/features/public/queries';
import { getServerLocale } from '@/lib/i18n/server';
import {
  formatLocalizedNumber,
  getTranslations,
  localizeCategoryName,
} from '@/lib/i18n/translations';
import { NewsCard } from '@/components/public/NewsCard';

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { category } = await getCategoryWithPosts(slug, 1, 1);
  if (!category) return { title: 'বিভাগ পাওয়া যায়নি' };
  return {
    title: category.name,
    description: category.description || `${category.name} বিভাগের সর্বশেষ সংবাদ`,
  };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const pageSize = 12;

  const [{ category, posts, total }, settings, locale] = await Promise.all([
    getCategoryWithPosts(slug, page, pageSize),
    getWebsiteSettings(),
    getServerLocale(),
  ]);

  if (!category) notFound();

  const t = getTranslations(locale);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const tz = settings.general.timezone || 'Asia/Dhaka';
  const catLabel = localizeCategoryName(category.name, category.slug, locale);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div
        style={{ borderBottomColor: category.color || '#C81E1E' }}
        className="pb-4 mb-6 border-b-2 flex flex-col sm:flex-row sm:items-end justify-between gap-2"
      >
        <div>
          <h1 className="bengali-heading text-2xl sm:text-3xl font-bold text-navy-900">
            {catLabel}
          </h1>
          {category.description && (
            <p className="text-sm text-gray-600 mt-1">{category.description}</p>
          )}
        </div>
        <span className="text-xs text-gray-500">
          {formatLocalizedNumber(total, locale)} {t.public.articlesFound}
        </span>
      </div>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <NewsCard key={post.id} post={post} timezone={tz} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 p-12 text-center text-gray-500 text-sm">
          {t.public.categoryEmpty}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link
              href={`/category/${category.slug}?page=${page - 1}`}
              className="px-4 py-2 text-sm border border-gray-300 bg-white hover:bg-gray-50 rounded-sm"
            >
              {locale === 'bn' ? 'পূর্ববর্তী' : 'Previous'}
            </Link>
          )}
          <span className="px-3 py-2 text-sm text-gray-600">
            {locale === 'bn' ? 'পৃষ্ঠা' : 'Page'} {formatLocalizedNumber(page, locale)} / {formatLocalizedNumber(totalPages, locale)}
          </span>
          {page < totalPages && (
            <Link
              href={`/category/${category.slug}?page=${page + 1}`}
              className="px-4 py-2 text-sm border border-gray-300 bg-white hover:bg-gray-50 rounded-sm"
            >
              {locale === 'bn' ? 'পরবর্তী' : 'Next'}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
