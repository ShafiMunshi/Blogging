import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAuthorWithPosts, getWebsiteSettings } from '@/features/public/queries';
import { NewsCard } from '@/components/public/NewsCard';
import { toBengaliDigits } from '@/lib/utils/bangla';

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { author } = await getAuthorWithPosts(slug, 1, 1);
  if (!author) return { title: 'লেখক পাওয়া যায়নি' };
  return {
    title: `${author.name} — ${author.designation}`,
    description: author.bio || `${author.name}-এর প্রকাশিত সংবাদসমূহ`,
  };
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const pageSize = 12;

  const [{ author, posts, total }, settings] = await Promise.all([
    getAuthorWithPosts(slug, page, pageSize),
    getWebsiteSettings(),
  ]);

  if (!author) notFound();
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const tz = settings.general.timezone || 'Asia/Dhaka';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-white border border-gray-200 rounded-sm p-6 mb-8 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        {author.avatar_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={author.avatar_url}
            alt={author.name}
            className="w-20 h-20 rounded-full object-cover border border-gray-300 shrink-0"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-navy-900 text-white text-2xl font-bold flex items-center justify-center shrink-0">
            {author.name.slice(0, 1)}
          </div>
        )}
        <div>
          <h1 className="bengali-heading text-2xl font-bold text-navy-900">{author.name}</h1>
          <p className="text-sm font-semibold text-brand-red">{author.designation}</p>
          {author.bio && <p className="text-sm text-gray-600 mt-2 max-w-2xl">{author.bio}</p>}
          <p className="text-xs text-gray-500 mt-2">মোট প্রতিবেদন: {toBengaliDigits(total)}টি</p>
        </div>
      </div>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <NewsCard key={post.id} post={post} timezone={tz} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 p-12 text-center text-gray-500 text-sm">
          এই লেখকের কোনো প্রকাশিত সংবাদ নেই।
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          {page > 1 && (
            <Link
              href={`/author/${author.slug}?page=${page - 1}`}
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
              href={`/author/${author.slug}?page=${page + 1}`}
              className="px-4 py-2 text-sm border border-gray-300 bg-white rounded-sm"
            >
              পরবর্তী
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
