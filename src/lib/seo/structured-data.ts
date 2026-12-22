import { getSiteUrl } from '@/lib/supabase/config';
import type { Post, VideoPost, WebsiteSettingsBundle } from '@/types/database';

export function buildNewsOrganizationJsonLd(settings: WebsiteSettingsBundle) {
  const siteUrl = getSiteUrl();
  const sameAs = Object.values(settings.social).filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@type': 'NewsMediaOrganization',
    name: settings.branding.siteName,
    alternateName: settings.branding.siteNameEn,
    url: siteUrl,
    logo: settings.branding.desktopLogoUrl || `${siteUrl}/favicon.ico`,
    sameAs,
    contactPoint: {
      '@type': 'ContactPoint',
      email: settings.general.contactEmail,
      telephone: settings.general.phone,
      contactType: 'editorial',
    },
  };
}

export function buildNewsArticleJsonLd(post: Post, settings: WebsiteSettingsBundle) {
  const siteUrl = getSiteUrl();
  const articleUrl = `${siteUrl}/news/${post.slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': post.canonical_url || articleUrl,
    },
    headline: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    image: post.og_image_url || post.featured_image_url ? [post.og_image_url || post.featured_image_url] : [],
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at || post.published_at || post.created_at,
    inLanguage: settings.general.defaultLanguage === 'en' ? 'en' : 'bn',
    articleSection: post.category?.name || 'সংবাদ',
    author: post.author
      ? {
          '@type': 'Person',
          name: post.author.name,
          url: `${siteUrl}/author/${post.author.slug}`,
        }
      : {
          '@type': 'Organization',
          name: settings.branding.siteName,
        },
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: settings.branding.siteName,
      logo: {
        '@type': 'ImageObject',
        url: settings.branding.desktopLogoUrl || `${siteUrl}/favicon.ico`,
      },
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; url: string }>) {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${siteUrl}${item.url}`,
    })),
  };
}

export function buildVideoObjectJsonLd(video: VideoPost, settings: WebsiteSettingsBundle) {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description || video.title,
    thumbnailUrl: video.thumbnail_url ? [video.thumbnail_url] : [],
    uploadDate: video.published_at || video.created_at,
    contentUrl: video.video_url,
    publisher: {
      '@type': 'NewsMediaOrganization',
      name: settings.branding.siteName,
      url: siteUrl,
    },
  };
}
