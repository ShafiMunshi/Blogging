'use client';

import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import type { StaticPage } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/badge';
import { Input, Label } from '@/components/ui/input';
import { RichTextEditor } from '@/components/admin/RichTextEditor';

const EMPTY = { title: '', slug: '', excerpt: '', content: '', is_published: true };

export default function AdminPagesPage() {
  const [pages, setPages] = useState<StaticPage[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);

  const load = async () => {
    const res = await fetch('/api/admin/pages');
    const data = await res.json();
    setPages(data.pages ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/admin/pages/${editingId}` : '/api/admin/pages';
    const method = editingId ? 'PATCH' : 'POST';
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, slug: form.slug || undefined }),
    });
    setForm(EMPTY);
    setEditingId(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('পেজটি মুছে ফেলতে চান?')) return;
    await fetch(`/api/admin/pages/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="bengali-heading text-2xl font-bold text-navy-900">স্ট্যাটিক পেজ ব্যবস্থাপনা</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-5">
          <h2 className="bengali-heading text-base font-bold text-navy-900 mb-4">
            {editingId ? 'পেজ সম্পাদনা' : 'নতুন পেজ তৈরি'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>পেজের শিরোনাম *</Label>
                <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <Label>স্লাগ (Slug)</Label>
                <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="about" />
              </div>
            </div>
            <div>
              <Label>কনটেন্ট</Label>
              <RichTextEditor
                key={editingId || 'new'}
                value={form.content}
                onChange={(html) => setForm((f) => ({ ...f, content: html }))}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
              <span>প্রকাশিত</span>
            </label>
            <div className="flex gap-2">
              <Button type="submit" variant="destructive">
                <Plus className="w-4 h-4" />
                <span>{editingId ? 'আপডেট করুন' : 'সংরক্ষণ করুন'}</span>
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={() => { setEditingId(null); setForm(EMPTY); }}>
                  বাতিল
                </Button>
              )}
            </div>
          </form>
        </Card>

        <Card className="lg:col-span-5 overflow-hidden h-fit">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs text-gray-600 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">পেজ</th>
                <th className="px-4 py-3">অবস্থা</th>
                <th className="px-4 py-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {pages.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-gray-900">{p.title}</p>
                    <p className="text-[11px] text-gray-500">/page/{p.slug}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={p.is_published ? 'green' : 'default'}>
                      {p.is_published ? 'প্রকাশিত' : 'খসড়া'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(p.id);
                        setForm({
                          title: p.title,
                          slug: p.slug,
                          excerpt: p.excerpt,
                          content: p.content,
                          is_published: p.is_published,
                        });
                      }}
                      className="text-gray-600 hover:text-navy-900"
                    >
                      <Edit2 className="w-4 h-4 inline" />
                    </button>
                    <button type="button" onClick={() => handleDelete(p.id)} className="text-gray-600 hover:text-brand-red">
                      <Trash2 className="w-4 h-4 inline" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
