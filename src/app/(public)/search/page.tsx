import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { getWebsiteSettings, searchPublishedPosts } from '@/features/public/queries';
import { NewsCard } from '@/components/public/NewsCard';
import { toBengaliDigits } from '@/lib/utils/bangla';

export const metadata: Metadata = {
  title: 'অনুসন্ধান',
  description: 'ভ্যান্টেজ নিউজে সংবাদ খুঁজুন',
};

interface Props {
  searchParams: Promise<{ q?: string; page?: string }>;
}

export default async function SearchPage({ searchParams }: Props) {
  const { q = '', page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const pageSize = 12;

  const [{ posts, total }, settings] = await Promise.all([
    searchPublishedPosts(q, page, pageSize),
    getWebsiteSettings(),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const tz = settings.general.timezone || 'Asia/Dhaka';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-white border border-gray-200 rounded-sm p-6 mb-8">
        <h1 className="bengali-heading text-2xl font-bold text-navy-900 mb-4">সংবাদ অনুসন্ধান</h1>
        <form action="/search" method="GET" className="flex gap-2 max-w-2xl">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="কী খুঁজতে চান তা লিখুন..."
            className="flex-1 h-11 px-4 border border-gray-300 rounded-sm text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
          />
          <button
            type="submit"
            className="h-11 px-6 bg-brand-red hover:bg-brand-redHover text-white font-semibold text-sm rounded-sm inline-flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>খুঁজুন</span>
          </button>
        </form>
        {q && (
          <p className="text-xs text-gray-500 mt-3">
            &ldquo;{q}&rdquo; এর জন্য মোট {toBengaliDigits(total)}টি ফলাফল পাওয়া গেছে।
          </p>
        )}
      </div>

      {q ? (
        posts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <NewsCard key={post.id} post={post} timezone={tz} />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                {page > 1 && (
                  <Link
                    href={`/search?q=${encodeURIComponent(q)}&page=${page - 1}`}
                    className="px-4 py-2 text-sm border border-gray-300 bg-white rounded-sm"
                  >
                    পূর্ববর্তী
                  </Link>
                )}
                <span className="px-3 py-2 text-sm text-gray-600">
                  পৃষ্ঠা {toBengaliDigits(page)} / {toBengaliDigits(totalPages)}
                </span>
                {page < totalPages && (
                  <Link
                    href={`/search?q=${encodeURIComponent(q)}&page=${page + 1}`}
                    className="px-4 py-2 text-sm border border-gray-300 bg-white rounded-sm"
                  >
                    পরবর্তী
                  </Link>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="bg-white border border-gray-200 p-12 text-center text-sm text-gray-500">
            কোনো মিল পাওয়া যায়নি। ভিন্ন শব্দ দিয়ে চেষ্টা করুন।
          </div>
        )
      ) : (
        <div className="bg-white border border-gray-200 p-12 text-center text-sm text-gray-500">
          অনুসন্ধান শুরু করতে উপরে যেকোনো শব্দ লিখুন।
        </div>
      )}
    </div>
  );
}
