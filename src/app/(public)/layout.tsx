import React from 'react';
import {
  getActiveCategories,
  getHeaderNavigation,
  getPublishedPages,
  getWebsiteSettings,
} from '@/features/public/queries';
import { formatBengaliDate, formatEnglishDate } from '@/lib/utils/bangla';
import { getServerLocale } from '@/lib/i18n/server';
import { SiteHeader } from '@/components/public/SiteHeader';
import { NewsletterSection } from '@/components/public/NewsletterSection';
import { SiteFooter } from '@/components/public/SiteFooter';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, navItems, categories, pages, locale] = await Promise.all([
    getWebsiteSettings(),
    getHeaderNavigation(),
    getActiveCategories(),
    getPublishedPages(),
    getServerLocale(),
  ]);

  const now = new Date();
  const tz = settings.general.timezone || 'Asia/Dhaka';
  const bengaliDate = formatBengaliDate(now, tz, { includeWeekday: true });
  const englishDate = formatEnglishDate(now, tz);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA]">
      <SiteHeader
        settings={settings}
        navItems={navItems}
        bengaliDate={bengaliDate}
        englishDate={englishDate}
      />
      <main className="flex-1">{children}</main>
      {settings.homepage.showNewsletter && <NewsletterSection />}
      <SiteFooter settings={settings} categories={categories} pages={pages} locale={locale} />
    </div>
  );
}
