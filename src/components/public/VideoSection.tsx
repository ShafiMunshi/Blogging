import Link from 'next/link';
import { ArrowRight, Play, Video } from 'lucide-react';
import type { VideoPost } from '@/types/database';
import type { Locale } from '@/lib/i18n/config';
import {
  formatLocalizedDate,
  getTranslations,
  localizeCategoryName,
} from '@/lib/i18n/translations';

interface VideoSectionProps {
  videos: VideoPost[];
  title?: string;
  timezone?: string;
  locale?: Locale;
}

export function VideoSection({
  videos,
  title,
  timezone = 'Asia/Dhaka',
  locale = 'en',
}: VideoSectionProps) {
  if (videos.length === 0) return null;
  const t = getTranslations(locale);
  const heading = title || t.public.videoNews;

  return (
    <section className="bg-navy-900 text-white py-10 my-8 border-y-4 border-brand-red">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-white/15">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-sm bg-brand-red flex items-center justify-center">
              <Video className="w-4 h-4 text-white" />
            </span>
            <h2 className="bengali-heading text-xl sm:text-2xl font-bold text-white">{heading}</h2>
          </div>

          <Link
            href="/videos"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-gray-200 hover:text-white transition-colors"
          >
            <span>{t.public.watchAllVideos}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {videos.map((video) => (
            <article
              key={video.id}
              className="group bg-navy-950/60 border border-white/10 rounded-sm overflow-hidden flex flex-col hover:border-brand-red/70 transition-colors"
            >
              <Link
                href={`/videos/${video.slug}`}
                className="relative block aspect-video bg-navy-800 overflow-hidden"
              >
                {video.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-navy-800 text-white/40">
                    <Video className="w-10 h-10" />
                  </div>
                )}

                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/45 transition-colors flex items-center justify-center">
                  <span className="w-12 h-12 rounded-full bg-brand-red/95 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </span>
                </div>

                {video.duration && (
                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/80 text-white text-[11px] font-semibold rounded-sm">
                    {video.duration}
                  </span>
                )}
              </Link>

              <div className="p-3.5 flex flex-col flex-1">
                {video.category && (
                  <span className="text-[11px] font-bold text-red-400 mb-1">
                    {localizeCategoryName(video.category.name, video.category.slug, locale)}
                  </span>
                )}
                <h3 className="bengali-heading text-sm sm:text-[15px] font-semibold text-white group-hover:text-red-300 transition-colors line-clamp-2">
                  <Link href={`/videos/${video.slug}`}>{video.title}</Link>
                </h3>
                <p className="text-[11px] text-gray-400 mt-auto pt-2.5">
                  {formatLocalizedDate(video.published_at || video.created_at, locale, timezone)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
