'use client';

import React, { useEffect, useState } from 'react';
import { Edit2, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import type { Author } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/badge';
import { Input, Label, Textarea } from '@/components/ui/input';
import { MediaPickerModal } from '@/components/admin/MediaPickerModal';

const EMPTY = {
  name: '',
  slug: '',
  designation: 'স্টাফ রিপোর্টার',
  bio: '',
  email: '',
  avatar_url: '',
  is_active: true,
};

export default function AdminAuthorsPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    const res = await fetch('/api/admin/authors');
    const data = await res.json();
    setAuthors(data.authors ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const url = editingId ? `/api/admin/authors/${editingId}` : '/api/admin/authors';
    const method = editingId ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, slug: form.slug || undefined }),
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
    if (!window.confirm('এই লেখককে মুছে ফেলতে চান?')) return;
    await fetch(`/api/admin/authors/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="bengali-heading text-2xl font-bold text-navy-900">লেখক ও প্রতিবেদক</h1>
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 p-5 h-fit">
          <h2 className="bengali-heading text-base font-bold text-navy-900 mb-4">
            {editingId ? 'লেখক সম্পাদনা' : 'নতুন লেখক যুক্ত করুন'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label>নাম *</Label>
              <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label>পদবী</Label>
              <Input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
            </div>
            <div>
              <Label>ইমেইল</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <Label>প্রোফাইল ছবি</Label>
              <div className="flex gap-2">
                <Input value={form.avatar_url} onChange={(e) => setForm({ ...form, avatar_url: e.target.value })} placeholder="URL" />
                <Button type="button" variant="outline" onClick={() => setMediaOpen(true)}>
                  <ImageIcon className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div>
              <Label>সংক্ষিপ্ত জীবনী</Label>
              <Textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              <span>সক্রিয়</span>
            </label>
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
                <th className="px-4 py-3">লেখক</th>
                <th className="px-4 py-3">পদবী</th>
                <th className="px-4 py-3">অবস্থা</th>
                <th className="px-4 py-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {authors.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-semibold text-gray-900">{a.name}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">{a.designation}</td>
                  <td className="px-4 py-3">
                    <Badge variant={a.is_active ? 'green' : 'default'}>
                      {a.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(a.id);
                        setForm({
                          name: a.name,
                          slug: a.slug,
                          designation: a.designation,
                          bio: a.bio,
                          email: a.email || '',
                          avatar_url: a.avatar_url || '',
                          is_active: a.is_active,
                        });
                      }}
                      className="text-gray-600 hover:text-navy-900"
                    >
                      <Edit2 className="w-4 h-4 inline" />
                    </button>
                    <button type="button" onClick={() => handleDelete(a.id)} className="text-gray-600 hover:text-brand-red">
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
        folder="authors"
        onSelect={(m) => setForm((f) => ({ ...f, avatar_url: m.public_url }))}
      />
    </div>
  );
}
