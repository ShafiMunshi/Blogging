'use client';

import React, { useEffect, useState } from 'react';
import { Upload, X, Check } from 'lucide-react';
import type { MediaItem } from '@/types/database';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { Button } from '@/components/ui/button';

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (media: MediaItem) => void;
  folder?: string;
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  folder = 'editorial',
}: MediaPickerModalProps) {
  const { t } = useLocale();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/media?type=image');
      const data = await res.json();
      setItems(data.media ?? []);
    } catch {
      setError(t.admin.media.loadError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) fetchMedia();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    try {
      const res = await fetch('/api/admin/media', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.admin.media.uploadError);
      } else if (data.media) {
        setItems((prev) => [data.media, ...prev]);
        onSelect(data.media);
        onClose();
      }
    } catch {
      setError(t.admin.media.networkError);
    } finally {
      setUploading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-sm shadow-xl max-w-4xl w-full max-h-[85vh] flex flex-col">
        <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between">
          <h3 className="bengali-heading text-base font-bold text-navy-900">{t.admin.media.title}</h3>
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-gray-200 flex items-center justify-between gap-3 bg-gray-50">
          <label className="inline-flex items-center gap-2 px-4 py-2 bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold rounded-sm cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{uploading ? t.admin.media.uploading : t.admin.media.uploadNew}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
          {error && <span className="text-xs text-red-600">{error}</span>}
        </div>

        <div className="p-4 overflow-y-auto flex-1">
          {loading ? (
            <p className="text-center text-sm text-gray-500 py-10">{t.common.loading}</p>
          ) : items.length === 0 ? (
            <p className="text-center text-sm text-gray-500 py-10">
              {t.admin.media.empty}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className="group relative border border-gray-200 rounded-sm overflow-hidden text-left hover:border-brand-red focus:outline-none"
                >
                  <div className="aspect-video bg-gray-100 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.public_url}
                      alt={item.alt_text || item.file_name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2 bg-white">
                    <p className="text-[11px] font-medium text-gray-800 truncate">
                      {item.file_name}
                    </p>
                  </div>
                  <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-brand-red text-white hidden group-hover:flex items-center justify-center">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-gray-200 flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            {t.common.close}
          </Button>
        </div>
      </div>
    </div>
  );
}
