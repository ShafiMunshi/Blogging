'use client';

import React, { useEffect, useState } from 'react';
import { GripVertical, Plus, Save, Trash2 } from 'lucide-react';
import type { Category, NavItemType } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/badge';
import { Input, Label } from '@/components/ui/input';

interface EditableMenuItem {
  tempId: string;
  label: string;
  item_type: NavItemType;
  category_id: string | null;
  custom_url: string | null;
  open_in_new_tab: boolean;
  is_active: boolean;
}

export default function AdminMenusPage() {
  const [menuId, setMenuId] = useState('');
  const [items, setItems] = useState<EditableMenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    Promise.all([fetch('/api/admin/menus'), fetch('/api/admin/categories')])
      .then(async ([mRes, cRes]) => {
        const mData = await mRes.json();
        const cData = await cRes.json();
        setMenuId(mData.menu?.id ?? '');
        setItems(
          (mData.items ?? []).map((it: Record<string, unknown>, i: number) => ({
            tempId: String(it.id ?? `item-${i}`),
            label: String(it.label ?? ''),
            item_type: (it.item_type as NavItemType) ?? 'custom',
            category_id: (it.category_id as string | null) ?? null,
            custom_url: (it.custom_url as string | null) ?? '/',
            open_in_new_tab: Boolean(it.open_in_new_tab),
            is_active: it.is_active !== false,
          }))
        );
        setCategories(cData.categories ?? []);
      })
      .catch(() => {});
  }, []);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        tempId: `new-${Date.now()}`,
        label: 'নতুন মেনু',
        item_type: 'category',
        category_id: categories[0]?.id ?? null,
        custom_url: '/',
        open_in_new_tab: false,
        is_active: true,
      },
    ]);
  };

  const handleDrop = (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) return;
    const next = [...items];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(targetIdx, 0, moved);
    setItems(next);
    setDragIdx(null);
  };

  const handleSave = async () => {
    if (!menuId) return;
    setSaving(true);
    setMessage('');
    const res = await fetch('/api/admin/menus', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        menuId,
        items: items.map((item, idx) => ({
          label: item.label,
          item_type: item.item_type,
          category_id: item.category_id,
          custom_url: item.custom_url,
          open_in_new_tab: item.open_in_new_tab,
          display_order: idx,
          is_active: item.is_active,
        })),
      }),
    });
    setSaving(false);
    setMessage(res.ok ? 'মেনু সফলভাবে সংরক্ষিত হয়েছে!' : 'সংরক্ষণ ব্যর্থ হয়েছে।');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="bengali-heading text-2xl font-bold text-navy-900">নেভিগেশন মেনু ম্যানেজার</h1>
          <p className="text-xs text-gray-500">ড্র্যাগ-অ্যান্ড-ড্রপ করে মেনুর ক্রম পরিবর্তন করুন</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={addItem}>
            <Plus className="w-4 h-4" />
            <span>আইটেম যুক্ত করুন</span>
          </Button>
          <Button type="button" variant="destructive" onClick={handleSave} disabled={saving}>
            <Save className="w-4 h-4" />
            <span>{saving ? 'সংরক্ষণ হচ্ছে...' : 'মেনু সংরক্ষণ করুন'}</span>
          </Button>
        </div>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-sm">
          {message}
        </div>
      )}

      <Card className="p-4 space-y-3">
        {items.map((item, idx) => (
          <div
            key={item.tempId}
            draggable
            onDragStart={() => setDragIdx(idx)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(idx)}
            className="p-3 bg-gray-50 border border-gray-200 rounded-sm grid grid-cols-1 md:grid-cols-12 gap-3 items-end cursor-move"
          >
            <div className="md:col-span-1 flex items-center justify-center pb-2 text-gray-400">
              <GripVertical className="w-5 h-5" />
            </div>
            <div className="md:col-span-3">
              <Label>লেবেল</Label>
              <Input
                value={item.label}
                onChange={(e) => {
                  const next = [...items];
                  next[idx].label = e.target.value;
                  setItems(next);
                }}
              />
            </div>
            <div className="md:col-span-2">
              <Label>ধরন</Label>
              <select
                value={item.item_type}
                onChange={(e) => {
                  const next = [...items];
                  next[idx].item_type = e.target.value as NavItemType;
                  setItems(next);
                }}
                className="w-full h-9 px-2 border border-gray-300 rounded-sm text-xs bg-white"
              >
                <option value="category">বিভাগ</option>
                <option value="custom">কাস্টম URL</option>
              </select>
            </div>
            <div className="md:col-span-4">
              <Label>{item.item_type === 'category' ? 'বিভাগ নির্বাচন' : 'URL'}</Label>
              {item.item_type === 'category' ? (
                <select
                  value={item.category_id || ''}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx].category_id = e.target.value || null;
                    setItems(next);
                  }}
                  className="w-full h-9 px-2 border border-gray-300 rounded-sm text-xs bg-white"
                >
                  <option value="">নির্বাচন করুন</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              ) : (
                <Input
                  value={item.custom_url || ''}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx].custom_url = e.target.value;
                    setItems(next);
                  }}
                  placeholder="/ বা https://..."
                />
              )}
            </div>
            <div className="md:col-span-2 flex items-center justify-between pb-1.5">
              <label className="flex items-center gap-1.5 text-xs">
                <input
                  type="checkbox"
                  checked={item.is_active}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx].is_active = e.target.checked;
                    setItems(next);
                  }}
                />
                <span>সক্রিয়</span>
              </label>
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                className="text-gray-500 hover:text-brand-red"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
