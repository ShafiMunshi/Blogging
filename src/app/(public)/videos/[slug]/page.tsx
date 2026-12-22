import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, ChevronRight } from 'lucide-react';
import { getPublishedVideos, getVideoBySlug, getWebsiteSettings } from '@/features/public/queries';
import { buildVideoObjectJsonLd } from '@/lib/seo/structured-data';
import { formatBengaliDate, getVideoEmbedUrl } from '@/lib/utils/bangla';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const video = await getVideoBySlug(slug);
  if (!video) return { title: 'ভিডিও পাওয়া যায়নি' };
  return {
    title: video.title,
    description: video.description || video.title,
    openGraph: {
      title: video.title,
      description: video.description || video.title,
      images: video.thumbnail_url ? [{ url: video.thumbnail_url }] : undefined,
    },
  };
}

export default async function VideoDetailPage({ params }: Props) {
  const { slug } = await params;
  const [video, settings, recentRes] = await Promise.all([
    getVideoBySlug(slug),
    getWebsiteSettings(),
    getPublishedVideos(1, 5),
  ]);

  if (!video) notFound();

  const tz = settings.general.timezone || 'Asia/Dhaka';
  const embedUrl = getVideoEmbedUrl(video.video_url, video.provider);
  const videoJsonLd = buildVideoObjectJsonLd(video, settings);
  const moreVideos = recentRes.videos.filter((v) => v.id !== video.id).slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
      />

      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
        <Link href="/" className="hover:text-brand-red">প্রচ্ছদ</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/videos" className="hover:text-brand-red">ভিডিও সংবাদ</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-700 truncate max-w-md">{video.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white border border-gray-200 rounded-sm overflow-hidden">
          <div className="aspect-video bg-black w-full">
            {video.provider === 'upload' ? (
              <video
                src={video.video_url}
                poster={video.thumbnail_url || undefined}
                controls
                className="w-full h-full"
              />
            ) : embedUrl ? (
              <iframe
                src={embedUrl}
                title={video.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white text-sm">
                ভিডিও প্লেয়ার লোড করা যায়নি।
              </div>
            )}
          </div>

          <div className="p-6">
            {video.category && (
              <span className="inline-block px-2.5 py-1 text-xs font-bold bg-brand-red text-white rounded-sm mb-3">
                {video.category.name}
              </span>
            )}
            <h1 className="bengali-heading text-2xl sm:text-3xl font-bold text-navy-900">
              {video.title}
            </h1>
            <p className="text-xs text-gray-500 mt-2 inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              {formatBengaliDate(video.published_at || video.created_at, tz)}
            </p>
            {video.description && (
              <p className="mt-4 text-base text-gray-700 bengali-body whitespace-pre-line">
                {video.description}
              </p>
            )}
          </div>
        </div>

        <aside className="lg:col-span-4 bg-white border border-gray-200 rounded-sm p-4 h-fit">
          <h2 className="bengali-heading text-base font-bold text-navy-900 pb-2.5 mb-3 border-b-2 border-brand-red">
            আরও ভিডিও
          </h2>
          <div className="space-y-4">
            {moreVideos.map((item) => (
              <Link key={item.id} href={`/videos/${item.slug}`} className="group flex gap-3">
                {item.thumbnail_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.thumbnail_url}
                    alt={item.title}
                    className="w-28 h-16 object-cover rounded-sm shrink-0 bg-navy-900"
                  />
                )}
                <div className="min-w-0">
                  <p className="bengali-heading text-sm font-semibold text-gray-900 group-hover:text-brand-red line-clamp-2">
                    {item.title}
                  </p>
                  <span className="text-[11px] text-gray-500">
                    {formatBengaliDate(item.published_at || item.created_at, tz)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
