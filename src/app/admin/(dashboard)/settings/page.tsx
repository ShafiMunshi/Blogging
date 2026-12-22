'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Image as ImageIcon, Save, Trash2, Upload } from 'lucide-react';
import type { WebsiteSettingsBundle } from '@/types/database';
import { DEFAULT_SETTINGS } from '@/features/public/seed-fallback';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { formatLocalizedDate } from '@/lib/i18n/translations';
import { utcToLocalInputValue } from '@/lib/utils/bangla';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/badge';
import { Input, Label, Textarea } from '@/components/ui/input';
import { MediaPickerModal } from '@/components/admin/MediaPickerModal';

type TabKey = 'branding' | 'appearance' | 'general' | 'social' | 'homepage' | 'seo';
type BrandingImageField =
  | 'desktopLogoUrl'
  | 'mobileLogoUrl'
  | 'footerLogoUrl'
  | 'faviconUrl'
  | 'defaultOgImageUrl';

export default function AdminSettingsPage() {
  const router = useRouter();
  const { locale, t } = useLocale();
  const s = t.admin.settings;

  const [settings, setSettings] = useState<WebsiteSettingsBundle>(DEFAULT_SETTINGS);
  const [tab, setTab] = useState<TabKey>('branding');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<BrandingImageField | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [mediaField, setMediaField] = useState<BrandingImageField | null>(null);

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
    setFeedback(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setFeedback({ type: 'success', text: s.savedSuccess });
        router.refresh();
      } else {
        setFeedback({ type: 'error', text: data.error || s.saveFailed });
      }
    } catch {
      setFeedback({ type: 'error', text: s.saveFailed });
    } finally {
      setSaving(false);
    }
  };

  const handleDirectUpload = async (field: BrandingImageField, file: File) => {
    setUploadingField(field);
    setFeedback(null);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'branding');

    try {
      const res = await fetch('/api/admin/media', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok || !data.media?.public_url) {
        setFeedback({ type: 'error', text: data.error || s.uploadFailed });
      } else {
        setSettings((prev) => ({
          ...prev,
          branding: {
            ...prev.branding,
            [field]: data.media.public_url,
            logoUploadedAt: new Date().toISOString(),
          },
        }));
        setFeedback({ type: 'success', text: s.uploadSuccess });
      }
    } catch {
      setFeedback({ type: 'error', text: s.uploadFailed });
    } finally {
      setUploadingField(null);
    }
  };

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: 'branding', label: s.tabs.branding },
    { key: 'appearance', label: s.tabs.appearance },
    { key: 'general', label: s.tabs.general },
    { key: 'social', label: s.tabs.social },
    { key: 'homepage', label: s.tabs.homepage },
    { key: 'seo', label: s.tabs.seo },
  ];

  const renderLogoCard = (label: string, field: BrandingImageField, darkPreview = false) => {
    const currentUrl = settings.branding[field] || '';
    const isUploading = uploadingField === field;

    return (
      <div className="border border-gray-200 rounded-sm p-4 bg-gray-50/60 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Label className="mb-0 text-sm font-semibold text-navy-900">{label}</Label>
          {currentUrl && (
            <button
              type="button"
              onClick={() =>
                setSettings((prev) => ({
                  ...prev,
                  branding: { ...prev.branding, [field]: '' },
                }))
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{s.removeImage}</span>
            </button>
          )}
        </div>

        {/* Live Logo Preview */}
        <div
          className={`h-20 rounded-sm border border-dashed flex items-center justify-center p-2 overflow-hidden ${
            darkPreview ? 'bg-navy-900 border-navy-700 text-gray-400' : 'bg-white border-gray-300 text-gray-400'
          }`}
        >
          {currentUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentUrl}
              alt={label}
              className="max-h-16 max-w-full object-contain"
            />
          ) : (
            <span className="text-xs text-center px-2">{s.noLogoPreview}</span>
          )}
        </div>

        {/* Direct Upload & Media Library Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold rounded-sm cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{isUploading ? s.uploading : s.uploadDirect}</span>
            <input
              type="file"
              accept="image/*,.ico,.svg"
              disabled={isUploading}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleDirectUpload(field, file);
                  e.target.value = '';
                }
              }}
            />
          </label>
          <Button type="button" variant="outline" size="sm" onClick={() => setMediaField(field)}>
            <ImageIcon className="w-3.5 h-3.5" />
            <span>{s.chooseLibrary}</span>
          </Button>
        </div>

        {/* Direct URL Input */}
        <Input
          value={currentUrl}
          onChange={(e) =>
            setSettings({
              ...settings,
              branding: { ...settings.branding, [field]: e.target.value },
            })
          }
          placeholder="https://..."
        />
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="bengali-heading text-2xl font-bold text-navy-900">{s.title}</h1>
          <p className="text-xs text-gray-500 mt-0.5">{s.subtitle}</p>
        </div>
        <Button variant="destructive" onClick={handleSave} disabled={saving}>
          <Save className="w-4 h-4" />
          <span>{saving ? t.common.saving : s.saveAll}</span>
        </Button>
      </div>

      {feedback && (
        <div
          className={`p-3 border text-sm rounded-sm flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-1 border-b border-gray-200">
        {tabs.map((tItem) => (
          <button
            key={tItem.key}
            type="button"
            onClick={() => setTab(tItem.key)}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-t-sm border-b-2 transition-colors ${
              tab === tItem.key
                ? 'border-brand-red text-brand-red bg-white'
                : 'border-transparent text-gray-600 hover:text-navy-900'
            }`}
          >
            {tItem.label}
          </button>
        ))}
      </div>

      <Card className="p-6">
        {tab === 'branding' && (
          <div className="space-y-6">
            <div>
              <h2 className="bengali-heading text-base font-bold text-navy-900">
                {s.siteIdentityHeading}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">{s.siteIdentityHelp}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div>
                  <Label>{s.siteNameEn}</Label>
                  <Input
                    value={settings.branding.siteNameEn}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        branding: { ...settings.branding, siteNameEn: e.target.value },
                      })
                    }
                    placeholder="Vantage News"
                  />
                </div>
                <div>
                  <Label>{s.siteNameBn}</Label>
                  <Input
                    value={settings.branding.siteName}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        branding: { ...settings.branding, siteName: e.target.value },
                      })
                    }
                    placeholder="ভ্যান্টেজ নিউজ"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>{s.tagline}</Label>
                  <Input
                    value={settings.branding.tagline}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        branding: { ...settings.branding, tagline: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <Label>{s.logoContent}</Label>
                  <Input
                    value={settings.branding.logoContent || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        branding: { ...settings.branding, logoContent: e.target.value },
                      })
                    }
                    placeholder={s.logoContentPlaceholder}
                  />
                </div>
                <div>
                  <Label>{s.logoUploadedAt}</Label>
                  <Input
                    type="datetime-local"
                    value={utcToLocalInputValue(
                      settings.branding.logoUploadedAt,
                      settings.general.timezone || 'Asia/Dhaka'
                    )}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSettings({
                        ...settings,
                        branding: {
                          ...settings.branding,
                          logoUploadedAt: val ? new Date(val).toISOString() : '',
                        },
                      });
                    }}
                  />
                  <p className="text-[11px] text-gray-500 mt-1">
                    {s.logoUploadedAtHelp}
                    {settings.branding.logoUploadedAt && (
                      <span className="ml-1 font-medium text-navy-900">
                        ({formatLocalizedDate(
                          settings.branding.logoUploadedAt,
                          locale,
                          settings.general.timezone || 'Asia/Dhaka',
                          { includeTime: true }
                        )})
                      </span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-gray-200">
              <h2 className="bengali-heading text-base font-bold text-navy-900">
                {s.logosHeading}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">{s.logosHelp}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                {renderLogoCard(s.desktopLogo, 'desktopLogoUrl', false)}
                {renderLogoCard(s.mobileLogo, 'mobileLogoUrl', false)}
                {renderLogoCard(s.footerLogo, 'footerLogoUrl', true)}
                {renderLogoCard(s.favicon, 'faviconUrl', false)}
                {renderLogoCard(s.defaultOgImage, 'defaultOgImageUrl', false)}
              </div>
            </div>
          </div>
        )}

        {tab === 'appearance' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label>{s.primaryColor}</Label>
              <Input
                type="color"
                value={settings.appearance.primaryColor}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...settings.appearance, primaryColor: e.target.value },
                  })
                }
                className="h-10 p-1"
              />
            </div>
            <div>
              <Label>{s.secondaryColor}</Label>
              <Input
                type="color"
                value={settings.appearance.secondaryColor}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...settings.appearance, secondaryColor: e.target.value },
                  })
                }
                className="h-10 p-1"
              />
            </div>
            <div>
              <Label>{s.accentColor}</Label>
              <Input
                type="color"
                value={settings.appearance.accentColor}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    appearance: { ...settings.appearance, accentColor: e.target.value },
                  })
                }
                className="h-10 p-1"
              />
            </div>
          </div>
        )}

        {tab === 'general' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>{s.defaultLanguage}</Label>
              <select
                value={settings.general.defaultLanguage || 'en'}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: {
                      ...settings.general,
                      defaultLanguage: e.target.value === 'bn' ? 'bn' : 'en',
                    },
                  })
                }
                className="w-full h-9 px-3 border border-gray-300 rounded-sm text-sm bg-white focus:outline-none focus:ring-2 focus:ring-navy-700"
              >
                <option value="en">English (Default)</option>
                <option value="bn">বাংলা (Bengali)</option>
              </select>
            </div>
            <div>
              <Label>{s.timezone}</Label>
              <Input
                value={settings.general.timezone}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, timezone: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label>{s.contactEmail}</Label>
              <Input
                value={settings.general.contactEmail}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, contactEmail: e.target.value },
                  })
                }
              />
            </div>
            <div>
              <Label>{s.phone}</Label>
              <Input
                value={settings.general.phone}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, phone: e.target.value },
                  })
                }
              />
            </div>
            <div className="md:col-span-2">
              <Label>{s.address}</Label>
              <Input
                value={settings.general.address}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, address: e.target.value },
                  })
                }
              />
            </div>
            <div className="md:col-span-2">
              <Label>{s.aboutText}</Label>
              <Textarea
                rows={3}
                value={settings.general.aboutText}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, aboutText: e.target.value },
                  })
                }
              />
            </div>
            <div className="md:col-span-2">
              <Label>{s.copyrightText}</Label>
              <Input
                value={settings.general.copyrightText}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, copyrightText: e.target.value },
                  })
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
              <span>{s.breakingTickerEnabled}</span>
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
              <span>{s.showVideoSection}</span>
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
              <span>{s.showEditorsChoice}</span>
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
              <span>{s.showNewsletter}</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <Label>{s.editorsChoiceTitle}</Label>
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
                <Label>{s.articlesPerCategory}</Label>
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
              <Label>{s.seoTitle}</Label>
              <Input
                value={settings.seo.defaultTitle}
                onChange={(e) =>
                  setSettings({ ...settings, seo: { ...settings.seo, defaultTitle: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>{s.seoDescription}</Label>
              <Textarea
                rows={3}
                value={settings.seo.defaultDescription}
                onChange={(e) =>
                  setSettings({ ...settings, seo: { ...settings.seo, defaultDescription: e.target.value } })
                }
              />
            </div>
            <div>
              <Label>{s.googleVerification}</Label>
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
            branding: {
              ...prev.branding,
              [mediaField]: m.public_url,
              logoUploadedAt: m.created_at || new Date().toISOString(),
            },
          }));
        }}
      />
    </div>
  );
}
