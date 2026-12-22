'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Edit, Eye, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import type { Post } from '@/types/database';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import {
  formatLocalizedDate,
  formatLocalizedNumber,
  localizeCategoryName,
} from '@/lib/i18n/translations';
import { Badge, Card } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function PostsManagerClient() {
  const { locale, t } = useLocale();
  const p = t.admin.posts;
  const [posts, setPosts] = useState<Post[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState('');
  const [trashed, setTrashed] = useState(false);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (trashed) params.set('trashed', '1');
    if (q.trim()) params.set('q', q.trim());

    try {
      const res = await fetch(`/api/admin/posts?${params.toString()}`);
      const data = await res.json();
      setPosts(data.posts ?? []);
      setTotal(data.total ?? 0);
    } finally {
      setLoading(false);
    }
  }, [status, trashed, q]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleDelete = async (id: string, permanent = false) => {
    const msg = permanent
      ? locale === 'bn'
        ? 'আপনি কি নিশ্চিত স্থায়ীভাবে মুছে ফেলতে চান?'
        : 'Are you sure you want to permanently delete this article?'
      : locale === 'bn'
      ? 'সংবাদটি ট্র্যাশে পাঠাতে চান?'
      : 'Move this article to trash?';
    if (!window.confirm(msg)) return;

    await fetch(`/api/admin/posts/${id}${permanent ? '?permanent=1' : ''}`, {
      method: 'DELETE',
    });
    loadPosts();
  };

  const handleRestore = async (id: string) => {
    await fetch(`/api/admin/posts/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'restore' }),
    });
    loadPosts();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="bengali-heading text-2xl font-bold text-navy-900">{p.title}</h1>
          <p className="text-xs text-gray-500">
            {formatLocalizedNumber(total, locale)} {t.public.articlesFound}
          </p>
        </div>
        <Link href="/admin/posts/new">
          <Button variant="destructive">
            <Plus className="w-4 h-4" />
            <span>{p.createNew}</span>
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card className="p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={p.searchPlaceholder}
            className="pl-9"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-9 px-3 border border-gray-300 rounded-sm text-sm bg-white"
        >
          <option value="">{p.allStatuses}</option>
          <option value="published">{p.published}</option>
          <option value="draft">{p.draft}</option>
          <option value="scheduled">{p.scheduled}</option>
          <option value="archived">{p.archived}</option>
        </select>

        <Button
          type="button"
          variant={trashed ? 'destructive' : 'outline'}
          size="sm"
          onClick={() => setTrashed((v) => !v)}
        >
          {trashed
            ? locale === 'bn'
              ? 'সক্রিয় সংবাদ দেখুন'
              : 'Show Active'
            : p.trash}
        </Button>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs text-gray-600 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">{t.common.title}</th>
                <th className="px-4 py-3">{p.category}</th>
                <th className="px-4 py-3">{t.common.status}</th>
                <th className="px-4 py-3">{t.common.date}</th>
                <th className="px-4 py-3 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-gray-500 text-xs">
                    {t.common.loading}
                  </td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-gray-500 text-xs">
                    {p.noPosts}
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 max-w-md">
                      <p className="font-semibold text-gray-900 line-clamp-1">{post.title}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        {post.is_breaking && (
                          <Badge variant="red">{t.public.breakingNews}</Badge>
                        )}
                        {post.homepage_slot !== 'none' && (
                          <Badge variant="navy">{post.homepage_slot}</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-700">
                      {post.category
                        ? localizeCategoryName(post.category.name, post.category.slug, locale)
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          post.status === 'published'
                            ? 'green'
                            : post.status === 'scheduled'
                            ? 'navy'
                            : 'amber'
                        }
                      >
                        {post.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {formatLocalizedDate(post.published_at || post.created_at, locale)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {!trashed ? (
                          <>
                            <Link
                              href={`/news/${post.slug}?preview=1`}
                              target="_blank"
                              className="p-1.5 text-gray-500 hover:text-navy-900"
                              title={locale === 'bn' ? 'প্রিভিউ' : 'Preview'}
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <Link
                              href={`/admin/posts/${post.id}/edit`}
                              className="p-1.5 text-gray-500 hover:text-navy-900"
                              title={t.common.edit}
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDelete(post.id, false)}
                              className="p-1.5 text-gray-500 hover:text-brand-red"
                              title={t.common.delete}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleRestore(post.id)}
                              className="p-1.5 text-emerald-600 hover:text-emerald-800"
                              title={p.restore}
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(post.id, true)}
                              className="p-1.5 text-brand-red hover:opacity-80"
                              title={p.permanentDelete}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
