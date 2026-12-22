import type { Metadata } from 'next';
import { Hind_Siliguri, Noto_Sans_Bengali } from 'next/font/google';
import { getWebsiteSettings } from '@/features/public/queries';
import { getSiteUrl } from '@/lib/supabase/config';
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
  const settings = await getWebsiteSettings();
  const siteUrl = getSiteUrl();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: settings.seo.defaultTitle || settings.branding.siteName,
      template: `%s | ${settings.branding.siteName}`,
    },
    description: settings.seo.defaultDescription,
    keywords: settings.seo.defaultKeywords,
    icons: settings.branding.faviconUrl ? { icon: settings.branding.faviconUrl } : undefined,
    openGraph: {
      type: 'website',
      siteName: settings.branding.siteName,
      title: settings.seo.defaultTitle,
      description: settings.seo.defaultDescription,
      url: siteUrl,
      images: settings.branding.defaultOgImageUrl
        ? [{ url: settings.branding.defaultOgImageUrl }]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.seo.defaultTitle,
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${notoSansBengali.variable} ${hindSiliguri.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased bg-[#F8F9FA] text-gray-900 min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
