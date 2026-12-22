'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Flame, TrendingUp, Eye } from 'lucide-react';
import type { Advertisement, Post } from '@/types/database';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import {
  formatLocalizedDate,
  formatLocalizedNumber,
  localizeCategoryName,
} from '@/lib/i18n/translations';
import { AdSlot } from '@/components/public/AdSlot';

interface SidebarProps {
  mostRead: Post[];
  trending: Post[];
  sidebarTopAd?: Advertisement | null;
  sidebarMiddleAd?: Advertisement | null;
  timezone?: string;
}

export function Sidebar({
  mostRead,
  trending,
  sidebarTopAd,
  sidebarMiddleAd,
  timezone = 'Asia/Dhaka',
}: SidebarProps) {
  const { locale, t } = useLocale();
  const [activeTab, setActiveTab] = useState<'mostRead' | 'trending'>('mostRead');
  const activeList = activeTab === 'mostRead' ? mostRead : trending;

  return (
    <aside className="space-y-6">
      {/* Sidebar Top Advertisement */}
      <AdSlot ad={sidebarTopAd} className="my-0" />

      {/* Ranked News Widget (Most Read / Trending) */}
      <div className="bg-white border border-gray-200 rounded-sm overflow-hidden">
        <div className="grid grid-cols-2 border-b border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={() => setActiveTab('mostRead')}
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors border-b-2 ${
              activeTab === 'mostRead'
                ? 'border-brand-red text-brand-red bg-white'
                : 'border-transparent text-gray-600 hover:text-navy-900'
            }`}
          >
            <Eye className="w-4 h-4" />
            <span>{t.public.mostRead}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('trending')}
            className={`py-3 px-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-colors border-b-2 ${
              activeTab === 'trending'
                ? 'border-brand-red text-brand-red bg-white'
                : 'border-transparent text-gray-600 hover:text-navy-900'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>{t.public.trending}</span>
          </button>
        </div>

        <ol className="divide-y divide-gray-200 px-4">
          {activeList.length > 0 ? (
            activeList.map((post, idx) => (
              <li key={post.id} className="py-3 flex items-start gap-3 group">
                <span className="shrink-0 w-7 h-7 rounded-sm bg-navy-900 text-white text-xs font-bold flex items-center justify-center mt-0.5 group-hover:bg-brand-red transition-colors">
                  {formatLocalizedNumber(idx + 1, locale)}
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/news/${post.slug}`}
                    className="bengali-heading text-sm font-semibold text-gray-900 group-hover:text-brand-red transition-colors line-clamp-2 block"
                  >
                    {post.title}
                  </Link>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-500">
                    {post.category && (
                      <span style={{ color: post.category.color || '#C81E1E' }} className="font-semibold">
                        {localizeCategoryName(post.category.name, post.category.slug, locale)}
                      </span>
                    )}
                    <span>•</span>
                    <span>{formatLocalizedDate(post.published_at || post.created_at, locale, timezone)}</span>
                  </div>
                </div>
              </li>
            ))
          ) : (
            <li className="py-6 text-center text-xs text-gray-500">{t.public.noPopularPosts}</li>
          )}
        </ol>
      </div>

      {/* Sidebar Middle Advertisement */}
      <AdSlot ad={sidebarMiddleAd} className="my-0" />

      {/* Popular Highlights */}
      {trending.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-sm p-4">
          <div className="flex items-center gap-2 pb-2.5 mb-3 border-b-2 border-navy-900">
            <Flame className="w-4 h-4 text-brand-red" />
            <h3 className="bengali-heading text-base font-bold text-navy-900">{t.public.popular}</h3>
          </div>
          <div className="space-y-3">
            {trending.slice(0, 3).map((post) => (
              <Link
                key={post.id}
                href={`/news/${post.slug}`}
                className="group flex gap-3 items-start"
              >
                {post.featured_image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={post.featured_image_url}
                    alt={post.title}
                    loading="lazy"
                    className="w-20 h-14 object-cover rounded-sm shrink-0 bg-gray-100"
                  />
                )}
                <div className="min-w-0">
                  <p className="bengali-heading text-sm font-semibold text-gray-900 group-hover:text-brand-red line-clamp-2">
                    {post.title}
                  </p>
                  <span className="text-[11px] text-gray-500">
                    {formatLocalizedDate(post.published_at || post.created_at, locale, timezone)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
