'use client';

import React, { useEffect, useState } from 'react';
import { Edit2, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import type { Category, PostStatus, VideoPost, VideoProvider } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/badge';
import { Input, Label, Textarea } from '@/components/ui/input';
import { MediaPickerModal } from '@/components/admin/MediaPickerModal';

const EMPTY = {
  title: '',
  slug: '',
  description: '',
  provider: 'youtube' as VideoProvider,
  video_url: '',
  thumbnail_url: '',
  duration: '',
  category_id: '',
  status: 'published' as PostStatus,
  is_featured: false,
};

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<VideoPost[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    const [vRes, cRes] = await Promise.all([
      fetch('/api/admin/videos'),
      fetch('/api/admin/categories'),
    ]);
    const vData = await vRes.json();
    const cData = await cRes.json();
    setVideos(vData.videos ?? []);
    setCategories(cData.categories ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const url = editingId ? `/api/admin/videos/${editingId}` : '/api/admin/videos';
    const method = editingId ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        slug: form.slug || undefined,
        category_id: form.category_id || null,
        thumbnail_url: form.thumbnail_url || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'সংরক্ষণ ব্যর্থ হয়েছে।');
      return;
    }
    setForm(EMPTY);
    setEditingId(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('ভিডিওটি মুছে ফেলতে চান?')) return;
    await fetch(`/api/admin/videos/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="bengali-heading text-2xl font-bold text-navy-900">ভিডিও সংবাদ ব্যবস্থাপনা</h1>
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 p-5 h-fit">
          <h2 className="bengali-heading text-base font-bold text-navy-900 mb-4">
            {editingId ? 'ভিডিও সম্পাদনা' : 'নতুন ভিডিও যুক্ত করুন'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label>ভিডিওর শিরোনাম *</Label>
              <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <Label>প্রোভাইডার</Label>
              <select
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value as VideoProvider })}
                className="w-full h-9 px-3 border border-gray-300 rounded-sm text-sm bg-white"
              >
                <option value="youtube">YouTube</option>
                <option value="vimeo">Vimeo</option>
                <option value="upload">আপলোডকৃত ভিডিও (MP4/WebM)</option>
              </select>
            </div>
            <div>
              <Label>ভিডিও URL *</Label>
              <Input required value={form.video_url} onChange={(e) => setForm({ ...form, video_url: e.target.value })} placeholder="https://youtube.com/watch?v=..." />
            </div>
            <div>
              <Label>থাম্বনেইল ছবি</Label>
              <div className="flex gap-2">
                <Input value={form.thumbnail_url} onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })} />
                <Button type="button" variant="outline" onClick={() => setMediaOpen(true)}>
                  <ImageIcon className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>বিভাগ</Label>
                <select
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className="w-full h-9 px-3 border border-gray-300 rounded-sm text-sm bg-white"
                >
                  <option value="">নির্বাচন করুন</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>দৈর্ঘ্য (Duration)</Label>
                <Input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="০৫:৩০" />
              </div>
            </div>
            <div>
              <Label>বিবরণ</Label>
              <Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <Label>অবস্থা</Label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as PostStatus })}
                className="w-full h-9 px-3 border border-gray-300 rounded-sm text-sm bg-white"
              >
                <option value="published">প্রকাশিত</option>
                <option value="draft">খসড়া</option>
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <Button type="submit" variant="destructive" className="flex-1">
                <Plus className="w-4 h-4" />
                <span>{editingId ? 'আপডেট করুন' : 'যুক্ত করুন'}</span>
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={() => { setEditingId(null); setForm(EMPTY); }}>
                  বাতিল
                </Button>
              )}
            </div>
          </form>
        </Card>

        <Card className="lg:col-span-8 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs text-gray-600 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">শিরোনাম</th>
                <th className="px-4 py-3">প্রোভাইডার</th>
                <th className="px-4 py-3">অবস্থা</th>
                <th className="px-4 py-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {videos.map((v) => (
                <tr key={v.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-semibold text-gray-900 max-w-sm truncate">{v.title}</td>
                  <td className="px-4 py-3 text-xs uppercase text-gray-500">{v.provider}</td>
                  <td className="px-4 py-3">
                    <Badge variant={v.status === 'published' ? 'green' : 'amber'}>{v.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(v.id);
                        setForm({
                          title: v.title,
                          slug: v.slug,
                          description: v.description,
                          provider: v.provider,
                          video_url: v.video_url,
                          thumbnail_url: v.thumbnail_url || '',
                          duration: v.duration || '',
                          category_id: v.category_id || '',
                          status: v.status,
                          is_featured: v.is_featured,
                        });
                      }}
                      className="text-gray-600 hover:text-navy-900"
                    >
                      <Edit2 className="w-4 h-4 inline" />
                    </button>
                    <button type="button" onClick={() => handleDelete(v.id)} className="text-gray-600 hover:text-brand-red">
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        folder="videos"
        onSelect={(m) => setForm((f) => ({ ...f, thumbnail_url: m.public_url }))}
      />
    </div>
  );
}
