'use client';

import React, { useEffect, useState } from 'react';
import { Edit2, Image as ImageIcon, Plus, Trash2 } from 'lucide-react';
import type { AdPosition, AdType, Advertisement } from '@/types/database';
import { Button } from '@/components/ui/button';
import { Badge, Card } from '@/components/ui/badge';
import { Input, Label, Textarea } from '@/components/ui/input';
import { MediaPickerModal } from '@/components/admin/MediaPickerModal';

const POSITIONS: Array<{ value: AdPosition; label: string }> = [
  { value: 'header_below_ticker', label: 'হেডার / টিকারের নিচে' },
  { value: 'homepage_below_hero', label: 'হোমপেজ হিরোর নিচে' },
  { value: 'sidebar_top', label: 'সাইডবার উপরে' },
  { value: 'sidebar_middle', label: 'সাইডবার মাঝে' },
  { value: 'article_top', label: 'সংবাদ পেজের উপরে' },
  { value: 'article_inline', label: 'সংবাদ পেজের ভেতরে' },
  { value: 'footer_top', label: 'ফুটারের উপরে' },
];

const EMPTY = {
  name: '',
  ad_type: 'image' as AdType,
  position: 'header_below_ticker' as AdPosition,
  desktop_image_url: '',
  mobile_image_url: '',
  html_content: '',
  destination_url: '',
  is_active: true,
  display_order: 0,
};

export default function AdminAdsPage() {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [mediaTarget, setMediaTarget] = useState<'desktop' | 'mobile' | null>(null);
  const [error, setError] = useState('');

  const load = async () => {
    const res = await fetch('/api/admin/advertisements');
    const data = await res.json();
    setAds(data.advertisements ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const url = editingId ? `/api/admin/advertisements/${editingId}` : '/api/admin/advertisements';
    const method = editingId ? 'PATCH' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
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
    if (!window.confirm('বিজ্ঞাপনটি মুছে ফেলতে চান?')) return;
    await fetch(`/api/admin/advertisements/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-6">
      <h1 className="bengali-heading text-2xl font-bold text-navy-900">বিজ্ঞাপন ব্যবস্থাপনা</h1>
      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-5 h-fit">
          <h2 className="bengali-heading text-base font-bold text-navy-900 mb-4">
            {editingId ? 'বিজ্ঞাপন সম্পাদনা' : 'নতুন বিজ্ঞাপন যুক্ত করুন'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <Label>বিজ্ঞাপনের নাম *</Label>
              <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>পজিশন</Label>
                <select
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value as AdPosition })}
                  className="w-full h-9 px-2 border border-gray-300 rounded-sm text-xs bg-white"
                >
                  {POSITIONS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label>ধরন</Label>
                <select
                  value={form.ad_type}
                  onChange={(e) => setForm({ ...form, ad_type: e.target.value as AdType })}
                  className="w-full h-9 px-2 border border-gray-300 rounded-sm text-xs bg-white"
                >
                  <option value="image">ব্যানার ছবি</option>
                  <option value="html">কাস্টম HTML</option>
                </select>
              </div>
            </div>

            {form.ad_type === 'image' ? (
              <>
                <div>
                  <Label>ডেস্কটপ ব্যানার URL</Label>
                  <div className="flex gap-2">
                    <Input value={form.desktop_image_url} onChange={(e) => setForm({ ...form, desktop_image_url: e.target.value })} />
                    <Button type="button" variant="outline" onClick={() => setMediaTarget('desktop')}>
                      <ImageIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Label>মোবাইল ব্যানার URL (ঐচ্ছিক)</Label>
                  <div className="flex gap-2">
                    <Input value={form.mobile_image_url} onChange={(e) => setForm({ ...form, mobile_image_url: e.target.value })} />
                    <Button type="button" variant="outline" onClick={() => setMediaTarget('mobile')}>
                      <ImageIcon className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Label>গন্তব্য URL</Label>
                  <Input value={form.destination_url} onChange={(e) => setForm({ ...form, destination_url: e.target.value })} placeholder="https://..." />
                </div>
              </>
            ) : (
              <div>
                <Label>অনুমোদিত HTML কোড (স্যানিটাইজড)</Label>
                <Textarea rows={4} value={form.html_content} onChange={(e) => setForm({ ...form, html_content: e.target.value })} />
              </div>
            )}

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
              <span>সক্রিয় বিজ্ঞাপন</span>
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

        <Card className="lg:col-span-7 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs text-gray-600 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">নাম</th>
                <th className="px-4 py-3">পজিশন</th>
                <th className="px-4 py-3">ইম্প্রেশন / ক্লিক</th>
                <th className="px-4 py-3">অবস্থা</th>
                <th className="px-4 py-3 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {ads.map((ad) => (
                <tr key={ad.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-semibold text-gray-900">{ad.name}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">{ad.position}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {ad.impressions} / {ad.clicks}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={ad.is_active ? 'green' : 'default'}>
                      {ad.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(ad.id);
                        setForm({
                          name: ad.name,
                          ad_type: ad.ad_type,
                          position: ad.position,
                          desktop_image_url: ad.desktop_image_url || '',
                          mobile_image_url: ad.mobile_image_url || '',
                          html_content: ad.html_content || '',
                          destination_url: ad.destination_url || '',
                          is_active: ad.is_active,
                          display_order: ad.display_order,
                        });
                      }}
                      className="text-gray-600 hover:text-navy-900"
                    >
                      <Edit2 className="w-4 h-4 inline" />
                    </button>
                    <button type="button" onClick={() => handleDelete(ad.id)} className="text-gray-600 hover:text-brand-red">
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
        open={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        folder="ads"
        onSelect={(m) => {
          if (mediaTarget === 'desktop') setForm((f) => ({ ...f, desktop_image_url: m.public_url }));
          if (mediaTarget === 'mobile') setForm((f) => ({ ...f, mobile_image_url: m.public_url }));
        }}
      />
    </div>
  );
}
