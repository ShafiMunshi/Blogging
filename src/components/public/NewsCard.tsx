import Link from 'next/link';
import { Clock, User } from 'lucide-react';
import type { Post } from '@/types/database';
import type { Locale } from '@/lib/i18n/config';
import {
  formatLocalizedDate,
  formatLocalizedNumber,
  localizeCategoryName,
} from '@/lib/i18n/translations';

interface NewsCardProps {
  post: Post;
  timezone?: string;
  variant?: 'vertical' | 'compact';
  showExcerpt?: boolean;
  locale?: Locale;
}

export function NewsCard({
  post,
  timezone = 'Asia/Dhaka',
  variant = 'vertical',
  showExcerpt = true,
  locale = 'en',
}: NewsCardProps) {
  const dateText = formatLocalizedDate(post.published_at || post.created_at, locale, timezone);
  const categoryLabel = post.category
    ? localizeCategoryName(post.category.name, post.category.slug, locale)
    : null;

  if (variant === 'compact') {
    return (
      <article className="group flex gap-3 py-3 border-b border-gray-200 last:border-b-0">
        {post.featured_image_url && (
          <Link
            href={`/news/${post.slug}`}
            className="shrink-0 w-24 h-16 sm:w-28 sm:h-20 overflow-hidden bg-gray-100 rounded-sm"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.featured_image_url}
              alt={post.featured_image_alt || post.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          {post.category && (
            <Link
              href={`/category/${post.category.slug}`}
              style={{ color: post.category.color || '#C81E1E' }}
              className="text-[11px] font-bold uppercase tracking-wide hover:underline"
            >
              {categoryLabel}
            </Link>
          )}
          <h3 className="bengali-heading text-sm sm:text-[15px] font-semibold text-gray-900 group-hover:text-brand-red transition-colors line-clamp-2 mt-0.5">
            <Link href={`/news/${post.slug}`}>{post.title}</Link>
          </h3>
          <p className="text-[11px] text-gray-500 mt-1">{dateText}</p>
        </div>
      </article>
    );
  }

  return (
    <article className="group bg-white border border-gray-200 rounded-sm overflow-hidden flex flex-col hover:border-gray-300 transition-colors">
      <Link
        href={`/news/${post.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-gray-100"
      >
        {post.featured_image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.featured_image_url}
            alt={post.featured_image_alt || post.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-navy-900 text-white/60 text-xs">
            {locale === 'bn' ? 'ভ্যান্টেজ নিউজ' : 'Vantage News'}
          </div>
        )}
        {post.category && (
          <span
            style={{ backgroundColor: post.category.color || '#C81E1E' }}
            className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[11px] font-semibold text-white rounded-sm shadow-sm"
          >
            {categoryLabel}
          </span>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="bengali-heading text-base sm:text-[17px] font-bold text-gray-900 group-hover:text-brand-red transition-colors line-clamp-2">
          <Link href={`/news/${post.slug}`}>{post.title}</Link>
        </h3>

        {showExcerpt && post.excerpt && (
          <p className="text-sm text-gray-600 line-clamp-2 mt-2 bengali-body">{post.excerpt}</p>
        )}

        <div className="mt-auto pt-3 flex items-center justify-between gap-2 text-[11px] text-gray-500 border-t border-gray-100">
          <div className="flex items-center gap-1.5 truncate">
            {post.author && (
              <Link
                href={`/author/${post.author.slug}`}
                className="inline-flex items-center gap-1 hover:text-navy-900 truncate"
              >
                <User className="w-3 h-3 shrink-0" />
                <span className="truncate">{post.author.name}</span>
              </Link>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span>{dateText}</span>
            <span className="inline-flex items-center gap-0.5 text-gray-400">
              <Clock className="w-3 h-3" />
              {formatLocalizedNumber(post.reading_time_minutes, locale)} {locale === 'bn' ? 'মি.' : 'min'}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
