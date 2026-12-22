'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Check, Search, Trash2, Upload, Video } from 'lucide-react';
import type { MediaItem } from '@/types/database';
import { formatFileSize } from '@/lib/utils/bangla';
import { Card } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [typeFilter, setTypeFilter] = useState('');
  const [q, setQ] = useState('');
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (typeFilter) params.set('type', typeFilter);
    if (q.trim()) params.set('q', q.trim());
    const res = await fetch(`/api/admin/media?${params.toString()}`);
    const data = await res.json();
    setItems(data.media ?? []);
  }, [typeFilter, q]);

  useEffect(() => {
    load();
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');

    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'library');

    const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      setError(data.error || 'আপলোড ব্যর্থ হয়েছে।');
      return;
    }
    load();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('এই মিডিয়া ফাইলটি মুছে ফেলতে চান?')) return;
    const res = await fetch(`/api/admin/media/${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'মুছে ফেলা যায়নি।');
      return;
    }
    load();
  };

  const copyUrl = (item: MediaItem) => {
    navigator.clipboard.writeText(item.public_url);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="bengali-heading text-2xl font-bold text-navy-900">মিডিয়া লাইব্রেরি</h1>
        <label className="inline-flex items-center gap-2 px-4 py-2 bg-brand-red hover:bg-brand-redHover text-white text-xs font-semibold rounded-sm cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{uploading ? 'আপলোড হচ্ছে...' : 'নতুন ফাইল আপলোড'}</span>
          <input
            type="file"
            accept="image/*,video/mp4,video/webm"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

      <Card className="p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ফাইলের নাম খুঁজুন..." className="pl-9" />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="h-9 px-3 border border-gray-300 rounded-sm text-sm bg-white"
        >
          <option value="">সব ফাইল</option>
          <option value="image">ছবি</option>
          <option value="video">ভিডিও</option>
        </select>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <Card key={item.id} className="overflow-hidden flex flex-col">
            <div className="aspect-video bg-gray-100 flex items-center justify-center overflow-hidden">
              {item.media_type === 'image' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.public_url} alt={item.alt_text || item.file_name} className="w-full h-full object-cover" />
              ) : (
                <Video className="w-10 h-10 text-gray-400" />
              )}
            </div>
            <div className="p-3 flex flex-col flex-1">
              <p className="text-xs font-semibold text-gray-900 truncate" title={item.file_name}>
                {item.file_name}
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                {formatFileSize(item.file_size)} • {item.media_type}
              </p>
              <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => copyUrl(item)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-navy-900 hover:text-brand-red"
                >
                  {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedId === item.id ? 'কপি হয়েছে' : 'URL কপি'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="text-gray-500 hover:text-brand-red"
                  title="মুছে ফেলুন"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
