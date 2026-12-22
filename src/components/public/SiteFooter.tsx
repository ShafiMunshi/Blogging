import Link from 'next/link';
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube } from 'lucide-react';
import type { Category, StaticPage, WebsiteSettingsBundle } from '@/types/database';

interface SiteFooterProps {
  settings: WebsiteSettingsBundle;
  categories: Category[];
  pages: StaticPage[];
}

export function SiteFooter({ settings, categories, pages }: SiteFooterProps) {
  const footerBg = settings.appearance.footerBg || '#0F1E36';

  return (
    <footer style={{ backgroundColor: footerBg }} className="text-gray-300 mt-auto border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div>
            <Link href="/" className="inline-block">
              {settings.branding.footerLogoUrl || settings.branding.darkLogoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={settings.branding.footerLogoUrl || settings.branding.darkLogoUrl}
                  alt={settings.branding.siteName}
                  className="h-10 w-auto object-contain"
                />
              ) : (
                <span className="bengali-heading text-2xl font-bold text-white">
                  {settings.branding.siteName}
                </span>
              )}
            </Link>
            {settings.branding.tagline && (
              <p className="text-xs text-red-400 font-medium mt-1">{settings.branding.tagline}</p>
            )}
            <p className="text-sm text-gray-400 mt-3 leading-relaxed">
              {settings.general.aboutText}
            </p>

            <div className="flex items-center gap-3 mt-4">
              {settings.social.facebook && (
                <a
                  href={settings.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-sm bg-white/10 hover:bg-brand-red flex items-center justify-center text-white transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {settings.social.youtube && (
                <a
                  href={settings.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-8 h-8 rounded-sm bg-white/10 hover:bg-brand-red flex items-center justify-center text-white transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              {settings.social.twitter && (
                <a
                  href={settings.social.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                  className="w-8 h-8 rounded-sm bg-white/10 hover:bg-brand-red flex items-center justify-center text-white transition-colors"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              )}
              {settings.social.instagram && (
                <a
                  href={settings.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-8 h-8 rounded-sm bg-white/10 hover:bg-brand-red flex items-center justify-center text-white transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {settings.social.linkedin && (
                <a
                  href={settings.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="w-8 h-8 rounded-sm bg-white/10 hover:bg-brand-red flex items-center justify-center text-white transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Categories Column */}
          <div>
            <h3 className="bengali-heading text-base font-bold text-white pb-2 mb-4 border-b border-white/15">
              গুরুত্বপূর্ণ বিভাগ
            </h3>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-3 text-sm">
              {categories.slice(0, 8).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Useful Links Column */}
          <div>
            <h3 className="bengali-heading text-base font-bold text-white pb-2 mb-4 border-b border-white/15">
              প্রয়োজনীয় লিংক
            </h3>
            <ul className="space-y-2 text-sm">
              {pages.map((page) => (
                <li key={page.id}>
                  <Link href={`/page/${page.slug}`} className="hover:text-white transition-colors">
                    {page.title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  যোগাযোগ করুন
                </Link>
              </li>
              <li>
                <Link href="/videos" className="hover:text-white transition-colors">
                  ভিডিও সংবাদ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="bengali-heading text-base font-bold text-white pb-2 mb-4 border-b border-white/15">
              যোগাযোগ
            </h3>
            <ul className="space-y-3 text-sm text-gray-300">
              {settings.general.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-brand-red shrink-0 mt-1" />
                  <span>{settings.general.address}</span>
                </li>
              )}
              {settings.general.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-brand-red shrink-0" />
                  <span>{settings.general.phone}</span>
                </li>
              )}
              {settings.general.contactEmail && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-brand-red shrink-0" />
                  <a href={`mailto:${settings.general.contactEmail}`} className="hover:text-white">
                    {settings.general.contactEmail}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-white/10 bg-black/25">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
          <p>{settings.general.copyrightText}</p>
          <div className="flex items-center gap-4">
            <Link href="/page/privacy-policy" className="hover:text-white">
              গোপনীয়তা নীতি
            </Link>
            <Link href="/page/terms" className="hover:text-white">
              ব্যবহারের শর্তাবলী
            </Link>
            <Link href="/sitemap.xml" className="hover:text-white">
              সাইটম্যাপ
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
