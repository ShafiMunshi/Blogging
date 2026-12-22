'use client';

import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Save } from 'lucide-react';
import type { WebsiteSettingsBundle } from '@/types/database';
import { DEFAULT_SETTINGS } from '@/features/public/seed-fallback';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/badge';
import { Input, Label, Textarea } from '@/components/ui/input';
import { MediaPickerModal } from '@/components/admin/MediaPickerModal';

type TabKey = 'branding' | 'appearance' | 'general' | 'social' | 'homepage' | 'seo';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<WebsiteSettingsBundle>(DEFAULT_SETTINGS);
  const [tab, setTab] = useState<TabKey>('branding');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [mediaField, setMediaField] = useState<keyof WebsiteSettingsBundle['branding'] | null>(null);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) setSettings(d.settings);
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    setMessage(res.ok ? 'সেটিংস সফলভাবে সংরক্ষিত হয়েছে এবং ক্যাশ রিভ্যালিডেট হয়েছে!' : 'সংরক্ষণ ব্যর্থ হয়েছে।');
  };

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'branding', label: 'ব্র্যান্ডিং ও লোগো' },
    { key: 'appearance', label: 'রঙ ও ডিজাইন' },
    { key: 'general', label: 'সাধারণ ও যোগাযোগ' },
    { key: 'social', label: 'সোশ্যাল মিডিয়া' },
    { key: 'homepage', label: 'হোমপেজ সেটিংস' },
    { key: 'seo', label: 'এসইও (SEO)' },
  ];

  const LogoInput = ({
    label,
    field,
  }: {
    label: string;
    field: keyof WebsiteSettingsBundle['branding'];
  }) => (
    <div>
      <Label>{label}</Label>
      <div className="flex gap-2">
        <Input
          value={settings.branding[field]}
          onChange={(e) =>
            setSettings({
              ...settings,
              branding: { ...settings.branding, [field]: e.target.value },
            })
          }
          placeholder="https://..."
        />
        <Button type="button" variant="outline" onClick={() => setMediaField(field)}>
          <ImageIcon className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="bengali-heading text-2xl font-bold text-navy-900">ওয়েবসাইট সেটিংস</h1>
        <Button variant="destructive" onClick={handleSave} disabled={saving}>
          <Save className="w-4 h-4" />
          <span>{saving ? 'সংরক্ষণ হচ্ছে...' : 'সব সেটিংস সংরক্ষণ করুন'}</span>
        </Button>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-sm">
          {message}
        </div>
      )}

      <div className="flex flex-wrap gap-1 border-b border-gray-200">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-t-sm border-b-2 transition-colors ${
              tab === t.key
                ? 'border-brand-red text-brand-red bg-white'
                : 'border-transparent text-gray-600 hover:text-navy-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card className="p-6">
        {tab === 'branding' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>ওয়েবসাইটের নাম (বাংলা)</Label>
              <Input
                value={settings.branding.siteName}
                onChange={(e) =>
                  setSettings({ ...settings, branding: { ...settings.branding, siteName: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>ওয়েবসাইটের নাম (English)</Label>
              <Input
                value={settings.branding.siteNameEn}
                onChange={(e) =>
                  setSettings({ ...settings, branding: { ...settings.branding, siteNameEn: e.target.value } })
                }
              />
            </div>
            <div className="md:col-span-2">
              <Label>ট্যাগলাইন</Label>
              <Input
                value={settings.branding.tagline}
                onChange={(e) =>
                  setSettings({ ...settings, branding: { ...settings.branding, tagline: e.target.value } })
                }
              />
            </div>
            <LogoInput label="ডেস্কটপ লোগো" field="desktopLogoUrl" />
            <LogoInput label="মোবাইল লোগো" field="mobileLogoUrl" />
            <LogoInput label="ফুটার / ডার্ক লোগো" field="footerLogoUrl" />
            <LogoInput label="ফ্যাভিকন (Favicon)" field="faviconUrl" />
            <LogoInput label="ডিফল্ট সোশ্যাল শেয়ার ছবি (OG Image)" field="defaultOgImageUrl" />
          </div>
        )}

        {tab === 'appearance' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label>প্রাইমারি নেভি রঙ</Label>
              <Input
                type="color"
                value={settings.appearance.primaryColor}
                onChange={(e) =>
                  setSettings({ ...settings, appearance: { ...settings.appearance, primaryColor: e.target.value } })
                }
                className="h-10 p-1"
              />
            </div>
            <div>
              <Label>সেকেন্ডারি নেভিগেশন রঙ</Label>
              <Input
                type="color"
                value={settings.appearance.secondaryColor}
                onChange={(e) =>
                  setSettings({ ...settings, appearance: { ...settings.appearance, secondaryColor: e.target.value } })
                }
                className="h-10 p-1"
              />
            </div>
            <div>
              <Label>অ্যাকসেন্ট লাল রঙ</Label>
              <Input
                type="color"
                value={settings.appearance.accentColor}
                onChange={(e) =>
                  setSettings({ ...settings, appearance: { ...settings.appearance, accentColor: e.target.value } })
                }
                className="h-10 p-1"
              />
            </div>
          </div>
        )}

        {tab === 'general' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>টাইমজোন</Label>
              <Input
                value={settings.general.timezone}
                onChange={(e) =>
                  setSettings({ ...settings, general: { ...settings.general, timezone: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>যোগাযোগ ইমেইল</Label>
              <Input
                value={settings.general.contactEmail}
                onChange={(e) =>
                  setSettings({ ...settings, general: { ...settings.general, contactEmail: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>ফোন নম্বর</Label>
              <Input
                value={settings.general.phone}
                onChange={(e) =>
                  setSettings({ ...settings, general: { ...settings.general, phone: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>অফিসের ঠিকানা</Label>
              <Input
                value={settings.general.address}
                onChange={(e) =>
                  setSettings({ ...settings, general: { ...settings.general, address: e.target.value } })
                }
              />
            </div>
            <div className="md:col-span-2">
              <Label>ফুটার পরিচিতি (About)</Label>
              <Textarea
                rows={3}
                value={settings.general.aboutText}
                onChange={(e) =>
                  setSettings({ ...settings, general: { ...settings.general, aboutText: e.target.value } })
                }
              />
            </div>
            <div className="md:col-span-2">
              <Label>কপিরাইট টেক্সট</Label>
              <Input
                value={settings.general.copyrightText}
                onChange={(e) =>
                  setSettings({ ...settings, general: { ...settings.general, copyrightText: e.target.value } })
                }
              />
            </div>
          </div>
        )}

        {tab === 'social' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(['facebook', 'youtube', 'twitter', 'instagram', 'linkedin'] as const).map((net) => (
              <div key={net}>
                <Label className="capitalize">{net} URL</Label>
                <Input
                  value={settings.social[net]}
                  onChange={(e) =>
                    setSettings({ ...settings, social: { ...settings.social, [net]: e.target.value } })
                  }
                />
              </div>
            ))}
          </div>
        )}

        {tab === 'homepage' && (
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={settings.homepage.breakingTickerEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    homepage: { ...settings.homepage, breakingTickerEnabled: e.target.checked },
                  })
                }
              />
              <span>ব্রেকিং নিউজ টিকার সক্রিয় রাখুন</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={settings.homepage.showVideoSection}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    homepage: { ...settings.homepage, showVideoSection: e.target.checked },
                  })
                }
              />
              <span>ভিডিও সংবাদ সেকশন দেখান</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={settings.homepage.showEditorsChoice}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    homepage: { ...settings.homepage, showEditorsChoice: e.target.checked },
                  })
                }
              />
              <span>সম্পাদকের পছন্দ সেকশন দেখান</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={settings.homepage.showNewsletter}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    homepage: { ...settings.homepage, showNewsletter: e.target.checked },
                  })
                }
              />
              <span>নিউজলেটার সাবস্ক্রিপশন সেকশন দেখান</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <Label>সম্পাদকের পছন্দ শিরোনাম</Label>
                <Input
                  value={settings.homepage.editorsChoiceTitle}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      homepage: { ...settings.homepage, editorsChoiceTitle: e.target.value },
                    })
                  }
                />
              </div>
              <div>
                <Label>প্রতি বিভাগে সংবাদের সংখ্যা</Label>
                <Input
                  type="number"
                  min={2}
                  max={8}
                  value={settings.homepage.articlesPerCategorySection}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      homepage: {
                        ...settings.homepage,
                        articlesPerCategorySection: Number(e.target.value) || 4,
                      },
                    })
                  }
                />
              </div>
            </div>
          </div>
        )}

        {tab === 'seo' && (
          <div className="space-y-4">
            <div>
              <Label>ডিফল্ট SEO টাইটেল</Label>
              <Input
                value={settings.seo.defaultTitle}
                onChange={(e) =>
                  setSettings({ ...settings, seo: { ...settings.seo, defaultTitle: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>ডিফল্ট SEO বিবরণ</Label>
              <Textarea
                rows={3}
                value={settings.seo.defaultDescription}
                onChange={(e) =>
                  setSettings({ ...settings, seo: { ...settings.seo, defaultDescription: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>Google Search Console ভেরিফিকেশন কোড</Label>
              <Input
                value={settings.seo.googleVerification}
                onChange={(e) =>
                  setSettings({ ...settings, seo: { ...settings.seo, googleVerification: e.target.value } })
                }
              />
            </div>
          </div>
        )}
      </Card>

      <MediaPickerModal
        open={mediaField !== null}
        onClose={() => setMediaField(null)}
        folder="branding"
        onSelect={(m) => {
          if (!mediaField) return;
          setSettings((prev) => ({
            ...prev,
            branding: { ...prev.branding, [mediaField]: m.public_url },
          }));
        }}
      />
    </div>
  );
}
