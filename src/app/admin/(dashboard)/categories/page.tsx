'use client';

import React, { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import type { Category } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/badge';
import { Input, Label, Textarea } from '@/components/ui/input';

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  color: '#C81E1E',
  display_order: 0,
  is_active: true,
  show_on_homepage: true,
  homepage_order: 0,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    const res = await fetch('/api/admin/categories');
    const data = await res.json();
    setCategories(data.categories ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const url = editingId ? `/api/admin/categories/${editingId}` : '/api/admin/categories';
    const method = editingId ? 'PATCH' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        slug: form.slug || undefined,
        display_order: Number(form.display_order) || 0,
        homepage_order: Number(form.homepage_order) || 0,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error || 'সংরক্ষণ ব্যর্থ হয়েছে।');
      return;
    }
    setForm(EMPTY_FORM);
    setEditingId(null);
    load();
  };

  const handleDelete = async (cat: Category) => {
    if (!window.confirm(`"${cat.name}" বিভাগটি মুছে ফেলতে চান?`)) return;
    const res = await fetch(`/api/admin/categories/${cat.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.status === 409) {
      const others = categories.filter((c) => c.id !== cat.id);
      if (others.length === 0) {
        setError(data.error);
        return;
      }
      const targetName = window.prompt(
        `${data.error}\nস্থানান্তরের জন্য নিচের যেকোনো বিভাগের স্লাগ লিখুন:\n${others
          .map((o) => `${o.slug} (${o.name})`)
          .join(', ')}`
      );
      const target = others.find((o) => o.slug === targetName?.trim());
      if (!target) return;
      const res2 = await fetch(`/api/admin/categories/${cat.id}?reassignTo=${target.id}`, {
        method: 'DELETE',
      });
      if (!res2.ok) {
        const d2 = await res2.json();
        setError(d2.error || 'মুছে ফেলা যায়নি।');
        return;
      }
    } else if (!res.ok) {
      setError(data.error || 'মুছে ফেলা যায়নি।');
      return;
    }
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="bengali-heading text-2xl font-bold text-navy-900">বিভাগ ব্যবস্থাপনা</h1>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-4 p-5 h-fit">
          <h2 className="bengali-heading text-base font-bold text-navy-900 mb-4">
            {editingId ? 'বিভাগ সম্পাদনা' : 'নতুন বিভাগ যুক্ত করুন'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label>বিভাগের নাম *</Label>
              <Input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="যেমন: বাংলাদেশ"
              />
            </div>
            <div>
              <Label>স্লাগ (Slug)</Label>
              <Input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="bangladesh"
              />
            </div>
            <div>
              <Label>বিবরণ</Label>
              <Textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>অ্যাকসেন্ট রঙ</Label>
                <Input
                  type="color"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="h-9 p-1"
                />
              </div>
              <div>
                <Label>মেনু ক্রম</Label>
                <Input
                  type="number"
                  value={form.display_order}
                  onChange={(e) => setForm({ ...form, display_order: Number(e.target.value) })}
                />
              </div>
            </div>
            <div>
              <Label>হোমপেজ ক্রম</Label>
              <Input
                type="number"
                value={form.homepage_order}
                onChange={(e) => setForm({ ...form, homepage_order: Number(e.target.value) })}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              <span>সক্রিয় বিভাগ</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.show_on_homepage}
                onChange={(e) => setForm({ ...form, show_on_homepage: e.target.checked })}
              />
              <span>হোমপেজ সেকশনে দেখান</span>
            </label>
            <div className="flex gap-2 pt-2">
              <Button type="submit" variant="destructive" disabled={saving} className="flex-1">
                <Plus className="w-4 h-4" />
                <span>{editingId ? 'আপডেট করুন' : 'যুক্ত করুন'}</span>
              </Button>
              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditingId(null);
                    setForm(EMPTY_FORM);
                  }}
                >
                  বাতিল
                </Button>
              )}
            </div>
          </form>
        </Card>

        <Card className="lg:col-span-8 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs text-gray-600 uppercase border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3">বিভাগ</th>
                  <th className="px-4 py-3">স্লাগ</th>
                  <th className="px-4 py-3">হোমপেজ</th>
                  <th className="px-4 py-3">অবস্থা</th>
                  <th className="px-4 py-3 text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {categories.map((cat) => (
                  <tr key={cat.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-semibold text-gray-900 flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-sm inline-block shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span>{cat.name}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{cat.slug}</td>
                    <td className="px-4 py-3 text-xs">
                      {cat.show_on_homepage ? (
                        <Badge variant="navy">হ্যাঁ (#{cat.homepage_order})</Badge>
                      ) : (
                        <span className="text-gray-400">না</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={cat.is_active ? 'green' : 'default'}>
                        {cat.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(cat.id);
                          setForm({
                            name: cat.name,
                            slug: cat.slug,
                            description: cat.description,
                            color: cat.color,
                            display_order: cat.display_order,
                            is_active: cat.is_active,
                            show_on_homepage: cat.show_on_homepage,
                            homepage_order: cat.homepage_order,
                          });
                        }}
                        className="text-gray-600 hover:text-navy-900"
                      >
                        <Edit2 className="w-4 h-4 inline" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cat)}
                        className="text-gray-600 hover:text-brand-red"
                      >
                        <Trash2 className="w-4 h-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
