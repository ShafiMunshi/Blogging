'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Edit, Eye, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import type { Post } from '@/types/database';
import { formatBengaliDate, toBengaliDigits } from '@/lib/utils/bangla';
import { Badge, Card } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function PostsManagerClient() {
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
      ? 'আপনি কি নিশ্চিত স্থায়ীভাবে মুছে ফেলতে চান?'
      : 'সংবাদটি ট্র্যাশে পাঠাতে চান?';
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
          <h1 className="bengali-heading text-2xl font-bold text-navy-900">সংবাদ ব্যবস্থাপনা</h1>
          <p className="text-xs text-gray-500">মোট {toBengaliDigits(total)}টি সংবাদ</p>
        </div>
        <Link href="/admin/posts/new">
          <Button variant="destructive">
            <Plus className="w-4 h-4" />
            <span>নতুন সংবাদ</span>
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
            placeholder="শিরোনাম বা স্লাগ দিয়ে খুঁজুন..."
            className="pl-9"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-9 px-3 border border-gray-300 rounded-sm text-sm bg-white"
        >
          <option value="">সব অবস্থা</option>
          <option value="published">প্রকাশিত</option>
          <option value="draft">খসড়া</option>
          <option value="scheduled">শিডিউল</option>
          <option value="archived">আর্কাইভ</option>
        </select>

        <Button
          type="button"
          variant={trashed ? 'destructive' : 'outline'}
          size="sm"
          onClick={() => setTrashed((v) => !v)}
        >
          {trashed ? 'সক্রিয় সংবাদ দেখুন' : 'ট্র্যাশ দেখুন'}
        </Button>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs text-gray-600 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">শিরোনাম</th>
                <th className="px-4 py-3">বিভাগ</th>
                <th className="px-4 py-3">অবস্থা</th>
                <th className="px-4 py-3">প্রকাশের তারিখ</th>
                <th className="px-4 py-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-gray-500 text-xs">
                    লোড হচ্ছে...
                  </td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-gray-500 text-xs">
                    কোনো সংবাদ পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 max-w-md">
                      <p className="font-semibold text-gray-900 line-clamp-1">{post.title}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        {post.is_breaking && <Badge variant="red">ব্রেকিং</Badge>}
                        {post.homepage_slot !== 'none' && (
                          <Badge variant="navy">{post.homepage_slot}</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-700">
                      {post.category?.name || '—'}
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
                      {formatBengaliDate(post.published_at || post.created_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {!trashed ? (
                          <>
                            <Link
                              href={`/news/${post.slug}?preview=1`}
                              target="_blank"
                              className="p-1.5 text-gray-500 hover:text-navy-900"
                              title="প্রিভিউ"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                            <Link
                              href={`/admin/posts/${post.id}/edit`}
                              className="p-1.5 text-gray-500 hover:text-navy-900"
                              title="সম্পাদনা"
                            >
                              <Edit className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDelete(post.id, false)}
                              className="p-1.5 text-gray-500 hover:text-brand-red"
                              title="ট্র্যাশে পাঠান"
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
                              title="পুনরুদ্ধার"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(post.id, true)}
                              className="p-1.5 text-brand-red hover:opacity-80"
                              title="স্থায়ীভাবে মুছুন"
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
