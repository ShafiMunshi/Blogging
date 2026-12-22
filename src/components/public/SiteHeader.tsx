'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronDown,
  Facebook,
  Instagram,
  Linkedin,
  Lock,
  Mail,
  Menu,
  Phone,
  Search,
  Twitter,
  X,
  Youtube,
} from 'lucide-react';
import type { NavigationItem, WebsiteSettingsBundle } from '@/types/database';
import { cn } from '@/lib/utils/cn';

interface SiteHeaderProps {
  settings: WebsiteSettingsBundle;
  navItems: NavigationItem[];
  bengaliDate: string;
  englishDate: string;
}

export function SiteHeader({
  settings,
  navItems,
  bengaliDate,
  englishDate,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const primaryBg = settings.appearance.primaryColor || '#0F1E36';
  const accentColor = settings.appearance.accentColor || '#C81E1E';

  return (
    <header className="w-full border-b border-gray-200 bg-white sticky top-0 z-40 shadow-sm">
      {/* Slim Dark Navy Top Info Bar */}
      <div style={{ backgroundColor: primaryBg }} className="text-gray-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-medium text-white">{bengaliDate}</span>
            {settings.general.showEnglishDate && englishDate && (
              <>
                <span className="text-gray-500 hidden sm:inline">|</span>
                <span className="text-gray-300 hidden sm:inline">{englishDate}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3 text-gray-300">
              {settings.general.contactEmail && (
                <a
                  href={`mailto:${settings.general.contactEmail}`}
                  className="inline-flex items-center gap-1 hover:text-white transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{settings.general.contactEmail}</span>
                </a>
              )}
              {settings.general.phone && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" />
                  <span>{settings.general.phone}</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {settings.social.facebook && (
                <a
                  href={settings.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="hover:text-white transition-colors"
                >
                  <Facebook className="w-3.5 h-3.5" />
                </a>
              )}
              {settings.social.youtube && (
                <a
                  href={settings.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="hover:text-white transition-colors"
                >
                  <Youtube className="w-3.5 h-3.5" />
                </a>
              )}
              {settings.social.twitter && (
                <a
                  href={settings.social.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  className="hover:text-white transition-colors"
                >
                  <Twitter className="w-3.5 h-3.5" />
                </a>
              )}
              {settings.social.instagram && (
                <a
                  href={settings.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="hover:text-white transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" />
                </a>
              )}
              {settings.social.linkedin && (
                <a
                  href={settings.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  className="hover:text-white transition-colors"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-[11px] text-gray-300 hover:text-white border-l border-gray-700 pl-3"
            >
              <Lock className="w-3 h-3" />
              <span>অ্যাডমিন</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main White Header */}
      <div
        style={{ backgroundColor: settings.appearance.headerBg || '#FFFFFF' }}
        className="border-b border-gray-200"
      >
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 rounded-sm border border-gray-200 text-navy-900 hover:bg-gray-50"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link href="/" className="flex flex-col group">
              {settings.branding.desktopLogoUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={settings.branding.desktopLogoUrl}
                    alt={settings.branding.siteName}
                    className="hidden sm:block h-11 w-auto object-contain"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={settings.branding.mobileLogoUrl || settings.branding.desktopLogoUrl}
                    alt={settings.branding.siteName}
                    className="sm:hidden h-9 w-auto object-contain"
                  />
                </>
              ) : (
                <div className="flex items-baseline gap-2">
                  <span
                    style={{ color: primaryBg }}
                    className="bengali-heading text-2xl sm:text-3xl font-bold tracking-tight"
                  >
                    {settings.branding.siteName}
                  </span>
                  {settings.branding.siteNameEn && (
                    <span
                      style={{ color: accentColor }}
                      className="hidden md:inline text-xs font-bold uppercase tracking-widest border-l border-gray-300 pl-2"
                    >
                      {settings.branding.siteNameEn}
                    </span>
                  )}
                </div>
              )}
              {settings.branding.tagline && (
                <span className="text-[11px] sm:text-xs text-gray-600 mt-0.5">
                  {settings.branding.tagline}
                </span>
              )}
            </Link>
          </div>

          {/* Right Header Widgets */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/videos"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-sm border border-gray-200 text-navy-900 hover:border-brand-red hover:text-brand-red transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-brand-red animate-pulse" />
              ভিডিও সংবাদ
            </Link>

            {searchOpen ? (
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-1">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="সংবাদ খুঁজুন..."
                  autoFocus
                  className="w-40 sm:w-64 h-9 px-3 text-sm border border-gray-300 rounded-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
                />
                <button
                  type="submit"
                  style={{ backgroundColor: accentColor }}
                  className="h-9 px-3 text-white text-xs font-semibold rounded-sm hover:opacity-90"
                >
                  খুঁজুন
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close Search"
                  className="h-9 w-9 inline-flex items-center justify-center text-gray-500 hover:text-gray-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-sm border border-gray-300 text-sm text-gray-700 hover:border-navy-900 hover:text-navy-900 transition-colors"
              >
                <Search className="w-4 h-4" />
                <span className="hidden sm:inline text-xs font-medium">অনুসন্ধান</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Navigation Bar */}
      <nav
        style={{ backgroundColor: settings.appearance.secondaryColor || '#172C4D', borderBottomColor: accentColor }}
        className="hidden lg:block border-b-2"
        aria-label="Main Navigation"
      >
        <div className="max-w-7xl mx-auto px-4">
          <ul className="flex items-center gap-0.5 overflow-x-auto">
            {navItems.map((item) => {
              const href = item.href || '/';
              const isActive =
                href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
              const hasChildren = (item.children?.length ?? 0) > 0;

              return (
                <li key={item.id} className="relative group shrink-0">
                  <Link
                    href={href}
                    target={item.open_in_new_tab ? '_blank' : undefined}
                    rel={item.open_in_new_tab ? 'noopener noreferrer' : undefined}
                    style={isActive ? { backgroundColor: accentColor } : undefined}
                    className={cn(
                      'inline-flex items-center gap-1 px-3.5 py-2.5 text-sm font-medium text-gray-100 hover:bg-white/10 transition-colors',
                      isActive && 'text-white font-semibold'
                    )}
                  >
                    <span>{item.label}</span>
                    {hasChildren && <ChevronDown className="w-3.5 h-3.5 opacity-80" />}
                  </Link>

                  {hasChildren && (
                    <ul className="invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all absolute left-0 top-full min-w-[190px] bg-white border border-gray-200 shadow-lg z-50 py-1">
                      {item.children!.map((child) => (
                        <li key={child.id}>
                          <Link
                            href={child.href || '/'}
                            className="block px-4 py-2 text-sm text-gray-800 hover:bg-gray-50 hover:text-brand-red"
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-navy-900 text-white border-t border-navy-800">
          <div className="px-4 py-3 space-y-1 max-h-[70vh] overflow-y-auto">
            {navItems.map((item) => {
              const href = item.href || '/';
              const isActive = pathname === href;
              return (
                <div key={item.id}>
                  <Link
                    href={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'block px-3 py-2 rounded-sm text-sm font-medium',
                      isActive ? 'bg-brand-red text-white' : 'text-gray-200 hover:bg-navy-800'
                    )}
                  >
                    {item.label}
                  </Link>
                  {(item.children?.length ?? 0) > 0 && (
                    <div className="pl-4 space-y-0.5">
                      {item.children!.map((child) => (
                        <Link
                          key={child.id}
                          href={child.href || '/'}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block px-3 py-1.5 text-xs text-gray-300 hover:text-white"
                        >
                          — {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <div className="pt-2 mt-2 border-t border-navy-800 flex items-center gap-3 text-xs text-gray-300">
              <Link href="/videos" onClick={() => setMobileMenuOpen(false)} className="hover:text-white">
                ভিডিও সংবাদ
              </Link>
              <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="hover:text-white">
                যোগাযোগ
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
