import Link from 'next/link';
import { Radio } from 'lucide-react';
import type { Post } from '@/types/database';

interface BreakingTickerProps {
  posts: Post[];
  label?: string;
  enabled?: boolean;
}

export function BreakingTicker({
  posts,
  label = 'ব্রেকিং নিউজ',
  enabled = true,
}: BreakingTickerProps) {
  if (!enabled || posts.length === 0) return null;

  const doubled = [...posts, ...posts];

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 flex items-center overflow-hidden">
        <div className="shrink-0 bg-brand-red text-white px-3 py-2 text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 z-10">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          <span>{label}</span>
        </div>

        <div className="flex-1 overflow-hidden py-2 pl-4 relative">
          <div className="ticker-track flex items-center gap-8 whitespace-nowrap animate-marquee w-max">
            {doubled.map((post, idx) => (
              <Link
                key={`${post.id}-${idx}`}
                href={`/news/${post.slug}`}
                className="inline-flex items-center gap-2 text-sm font-medium text-gray-800 hover:text-brand-red transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-brand-red shrink-0" />
                <span>{post.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
