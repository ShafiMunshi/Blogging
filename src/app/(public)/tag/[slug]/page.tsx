import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTagWithPosts, getWebsiteSettings } from '@/features/public/queries';
import { NewsCard } from '@/components/public/NewsCard';
import { toBengaliDigits } from '@/lib/utils/bangla';

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { tag } = await getTagWithPosts(slug, 1, 1);
  if (!tag) return { title: 'ট্যাগ পাওয়া যায়নি' };
  return { title: `#${tag.name}` };
}

export default async function TagPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  const [{ tag, posts, total }, settings] = await Promise.all([
    getTagWithPosts(slug, page, 12),
    getWebsiteSettings(),
  ]);

  if (!tag) notFound();
  const tz = settings.general.timezone || 'Asia/Dhaka';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="pb-4 mb-6 border-b-2 border-navy-900 flex items-end justify-between">
        <h1 className="bengali-heading text-2xl sm:text-3xl font-bold text-navy-900">
          #{tag.name}
        </h1>
        <span className="text-xs text-gray-500">মোট {toBengaliDigits(total)}টি সংবাদ</span>
      </div>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <NewsCard key={post.id} post={post} timezone={tz} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 p-12 text-center text-gray-500 text-sm">
          এই ট্যাগে কোনো সংবাদ পাওয়া যায়নি।
        </div>
      )}
    </div>
  );
}
