import type { Metadata } from 'next';
import Link from 'next/link';
import { Play, Video } from 'lucide-react';
import { getPublishedVideos, getWebsiteSettings } from '@/features/public/queries';
import { formatBengaliDate, toBengaliDigits } from '@/lib/utils/bangla';

export const metadata: Metadata = {
  title: 'ভিডিও সংবাদ',
  description: 'ভ্যান্টেজ নিউজের সর্বশেষ ভিডিও প্রতিবেদন ও বিশ্লেষণ',
};

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export default async function VideosListingPage({ searchParams }: Props) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const pageSize = 12;

  const [{ videos, total }, settings] = await Promise.all([
    getPublishedVideos(page, pageSize),
    getWebsiteSettings(),
  ]);

  const tz = settings.general.timezone || 'Asia/Dhaka';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="pb-4 mb-6 border-b-2 border-brand-red flex items-end justify-between">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-sm bg-brand-red text-white flex items-center justify-center">
            <Video className="w-4 h-4" />
          </span>
          <h1 className="bengali-heading text-2xl sm:text-3xl font-bold text-navy-900">
            ভিডিও সংবাদ
          </h1>
        </div>
        <span className="text-xs text-gray-500">মোট {toBengaliDigits(total)}টি ভিডিও</span>
      </div>

      {videos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <article
              key={video.id}
              className="group bg-white border border-gray-200 rounded-sm overflow-hidden flex flex-col"
            >
              <Link
                href={`/videos/${video.slug}`}
                className="relative block aspect-video bg-navy-900 overflow-hidden"
              >
                {video.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/40">
                    <Video className="w-10 h-10" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <span className="w-12 h-12 rounded-full bg-brand-red text-white flex items-center justify-center shadow-lg">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </span>
                </div>
                {video.duration && (
                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 text-white text-[11px] rounded-sm">
                    {video.duration}
                  </span>
                )}
              </Link>
              <div className="p-4 flex flex-col flex-1">
                {video.category && (
                  <span className="text-[11px] font-bold text-brand-red mb-1">
                    {video.category.name}
                  </span>
                )}
                <h2 className="bengali-heading text-base font-bold text-gray-900 group-hover:text-brand-red line-clamp-2">
                  <Link href={`/videos/${video.slug}`}>{video.title}</Link>
                </h2>
                <p className="text-xs text-gray-500 mt-auto pt-3">
                  {formatBengaliDate(video.published_at || video.created_at, tz)}
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-gray-200 p-12 text-center text-sm text-gray-500">
          এখনো কোনো ভিডিও প্রকাশিত হয়নি।
        </div>
      )}
    </div>
  );
}
