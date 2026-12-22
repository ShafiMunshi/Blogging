import type { Metadata } from 'next';
import { Hind_Siliguri, Noto_Sans_Bengali } from 'next/font/google';
import { getWebsiteSettings } from '@/features/public/queries';
import { getSiteUrl } from '@/lib/supabase/config';
import { getServerLocale } from '@/lib/i18n/server';
import { LocaleProvider } from '@/lib/i18n/LocaleProvider';
import { localizeSiteName } from '@/lib/i18n/translations';
import './globals.css';

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-bengali',
  display: 'swap',
});

const hindSiliguri = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['500', '600', '700'],
  variable: '--font-hind-siliguri',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const [settings, locale] = await Promise.all([getWebsiteSettings(), getServerLocale()]);
  const siteUrl = getSiteUrl();
  const displaySiteName = localizeSiteName(settings.branding, locale);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default:
        locale === 'en'
          ? displaySiteName
          : settings.seo.defaultTitle || displaySiteName,
      template: `%s | ${displaySiteName}`,
    },
    description: settings.seo.defaultDescription,
    keywords: settings.seo.defaultKeywords,
    icons: settings.branding.faviconUrl ? { icon: settings.branding.faviconUrl } : undefined,
    openGraph: {
      type: 'website',
      siteName: displaySiteName,
      title: locale === 'en' ? displaySiteName : settings.seo.defaultTitle,
      description: settings.seo.defaultDescription,
      url: siteUrl,
      images: settings.branding.defaultOgImageUrl
        ? [{ url: settings.branding.defaultOgImageUrl }]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: locale === 'en' ? displaySiteName : settings.seo.defaultTitle,
      description: settings.seo.defaultDescription,
    },
    robots: {
      index: settings.seo.robotsIndex,
      follow: settings.seo.robotsIndex,
    },
    verification: settings.seo.googleVerification
      ? { google: settings.seo.googleVerification }
      : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getServerLocale();

  return (
    <html
      lang={locale}
      className={`${notoSansBengali.variable} ${hindSiliguri.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased bg-[#F8F9FA] text-gray-900 min-h-screen flex flex-col">
        <LocaleProvider initialLocale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
