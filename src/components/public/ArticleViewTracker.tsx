'use client';

import { useEffect } from 'react';

export function ArticleViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    if (!postId || postId.startsWith('seed-')) return;
    fetch('/api/views', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId }),
    }).catch(() => {});
  }, [postId]);

  return null;
}
