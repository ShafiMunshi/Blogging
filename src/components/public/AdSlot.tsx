'use client';

import React, { useEffect } from 'react';
import type { Advertisement } from '@/types/database';
import { sanitizeHtml } from '@/lib/utils/bangla';

interface AdSlotProps {
  ad: Advertisement | null | undefined;
  className?: string;
}

export function AdSlot({ ad, className = '' }: AdSlotProps) {
  useEffect(() => {
    if (!ad?.id) return;
    fetch('/api/ads/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adId: ad.id, event: 'impression' }),
    }).catch(() => {});
  }, [ad?.id]);

  if (!ad || !ad.is_active) return null;

  const handleClick = () => {
    fetch('/api/ads/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adId: ad.id, event: 'click' }),
    }).catch(() => {});
  };

  if (ad.ad_type === 'html' && ad.html_content) {
    return (
      <div className={`w-full my-4 flex flex-col items-center ${className}`}>
        <span className="text-[10px] uppercase tracking-wider text-gray-400 mb-1">বিজ্ঞাপন</span>
        <div
          onClick={handleClick}
          className="w-full overflow-hidden flex justify-center"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(ad.html_content) }}
        />
      </div>
    );
  }

  if (!ad.desktop_image_url && !ad.mobile_image_url) return null;

  const imgContent = (
    <>
      {ad.desktop_image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ad.desktop_image_url}
          alt={ad.name}
          className="hidden sm:block max-w-full h-auto mx-auto border border-gray-200"
          loading="lazy"
        />
      )}
      {(ad.mobile_image_url || ad.desktop_image_url) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ad.mobile_image_url || ad.desktop_image_url || ''}
          alt={ad.name}
          className="sm:hidden max-w-full h-auto mx-auto border border-gray-200"
          loading="lazy"
        />
      )}
    </>
  );

  return (
    <div className={`w-full my-4 flex flex-col items-center ${className}`}>
      <span className="text-[10px] uppercase tracking-wider text-gray-400 mb-1">বিজ্ঞাপন</span>
      {ad.destination_url ? (
        <a
          href={ad.destination_url}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={handleClick}
          className="block w-full"
        >
          {imgContent}
        </a>
      ) : (
        imgContent
      )}
    </div>
  );
}
