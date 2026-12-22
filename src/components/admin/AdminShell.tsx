'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  ListTree,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Newspaper,
  Settings,
  ShieldCheck,
  Users,
  UserSquare2,
  Video,
  History,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { hasMinimumRole } from '@/lib/auth/permissions';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { localizeSiteName } from '@/lib/i18n/translations';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import type { BrandingSettings, Profile, UserRole } from '@/types/database';
import { cn } from '@/lib/utils/cn';

type NavKey =
  | 'dashboard'
  | 'posts'
  | 'categories'
  | 'authors'
  | 'media'
  | 'videos'
  | 'advertisements'
  | 'menus'
  | 'pages'
  | 'newsletter'
  | 'settings'
  | 'users'
  | 'auditLogs';

interface NavEntry {
  href: string;
  key: NavKey;
  icon: React.ComponentType<{ className?: string }>;
  minRole: UserRole;
}

const ADMIN_NAV: NavEntry[] = [
  { href: '/admin', key: 'dashboard', icon: LayoutDashboard, minRole: 'author' },
  { href: '/admin/posts', key: 'posts', icon: Newspaper, minRole: 'author' },
  { href: '/admin/categories', key: 'categories', icon: FolderTree, minRole: 'editor' },
  { href: '/admin/authors', key: 'authors', icon: UserSquare2, minRole: 'editor' },
  { href: '/admin/media', key: 'media', icon: ImageIcon, minRole: 'author' },
  { href: '/admin/videos', key: 'videos', icon: Video, minRole: 'editor' },
  { href: '/admin/advertisements', key: 'advertisements', icon: Megaphone, minRole: 'admin' },
  { href: '/admin/menus', key: 'menus', icon: ListTree, minRole: 'admin' },
  { href: '/admin/pages', key: 'pages', icon: FileText, minRole: 'admin' },
  { href: '/admin/newsletter', key: 'newsletter', icon: Mail, minRole: 'admin' },
  { href: '/admin/settings', key: 'settings', icon: Settings, minRole: 'admin' },
  { href: '/admin/users', key: 'users', icon: Users, minRole: 'admin' },
  { href: '/admin/audit-logs', key: 'auditLogs', icon: History, minRole: 'admin' },
];

export function AdminShell({
  profile,
  branding,
  children,
}: {
  profile: Profile;
  branding?: BrandingSettings;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, t } = useLocale();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNav = ADMIN_NAV.filter((item) => hasMinimumRole(profile.role, item.minRole));
  const siteName = branding ? localizeSiteName(branding, locale) : 'Vantage News';
  const initials = siteName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || 'VN';

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
    router.push('/admin/login');
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-navy-900 text-gray-200">
      <div className="h-14 px-4 flex items-center justify-between border-b border-white/10">
        {!collapsed && (
          <Link href="/admin" className="flex items-center gap-2 font-bold text-white min-w-0">
            {branding?.footerLogoUrl || branding?.desktopLogoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={branding.footerLogoUrl || branding.desktopLogoUrl}
                alt={siteName}
                className="h-7 w-auto max-w-[140px] object-contain"
              />
            ) : (
              <>
                <span className="w-7 h-7 rounded-sm bg-brand-red flex items-center justify-center text-xs font-extrabold shrink-0">
                  {initials}
                </span>
                <span className="bengali-heading text-base tracking-tight truncate">{siteName}</span>
              </>
            )}
          </Link>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          className="hidden lg:inline-flex p-1.5 rounded-sm text-gray-400 hover:text-white hover:bg-white/10"
          aria-label="Collapse sidebar"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const label = t.admin.nav[item.key];
          const active =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? label : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-sm text-sm font-medium transition-colors',
                active
                  ? 'bg-brand-red text-white'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        {!collapsed && (
          <div className="mb-2 px-2">
            <p className="text-xs font-semibold text-white truncate">
              {profile.full_name || profile.email}
            </p>
            <p className="text-[11px] text-gray-400 inline-flex items-center gap-1 capitalize">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              {profile.role.replace('_', ' ')}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/10 rounded-sm transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!collapsed && <span>{t.admin.logout}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-gray-100">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-all duration-200 sticky top-0 h-screen',
          collapsed ? 'w-16' : 'w-60'
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-64 h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-sm border border-gray-200 text-gray-700"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-gray-700 truncate">
              {siteName} — {t.admin.panelTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageSwitcher variant="light" />
            <Link
              href="/admin/posts/new"
              className="px-3 py-1.5 bg-brand-red hover:bg-brand-redHover text-white text-xs font-semibold rounded-sm transition-colors"
            >
              {t.admin.newArticle}
            </Link>
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-navy-900 hover:text-brand-red border border-gray-200 px-2.5 py-1.5 rounded-sm bg-gray-50"
            >
              <span>{t.admin.viewWebsite}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
