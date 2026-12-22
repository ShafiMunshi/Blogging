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
import type { Profile, UserRole } from '@/types/database';
import { cn } from '@/lib/utils/cn';

interface NavEntry {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  minRole: UserRole;
}

const ADMIN_NAV: NavEntry[] = [
  { href: '/admin', label: 'ড্যাশবোর্ড', icon: LayoutDashboard, minRole: 'author' },
  { href: '/admin/posts', label: 'সংবাদ ব্যবস্থাপনা', icon: Newspaper, minRole: 'author' },
  { href: '/admin/categories', label: 'বিভাগসমূহ', icon: FolderTree, minRole: 'editor' },
  { href: '/admin/authors', label: 'লেখক ও প্রতিবেদক', icon: UserSquare2, minRole: 'editor' },
  { href: '/admin/media', label: 'মিডিয়া লাইব্রেরি', icon: ImageIcon, minRole: 'author' },
  { href: '/admin/videos', label: 'ভিডিও সংবাদ', icon: Video, minRole: 'editor' },
  { href: '/admin/advertisements', label: 'বিজ্ঞাপন', icon: Megaphone, minRole: 'admin' },
  { href: '/admin/menus', label: 'নেভিগেশন মেনু', icon: ListTree, minRole: 'admin' },
  { href: '/admin/pages', label: 'স্ট্যাটিক পেজ', icon: FileText, minRole: 'admin' },
  { href: '/admin/newsletter', label: 'নিউজলেটার', icon: Mail, minRole: 'admin' },
  { href: '/admin/settings', label: 'ওয়েবসাইট সেটিংস', icon: Settings, minRole: 'admin' },
  { href: '/admin/users', label: 'ইউজার ও রোল', icon: Users, minRole: 'admin' },
  { href: '/admin/audit-logs', label: 'অডিট লগ', icon: History, minRole: 'admin' },
];

export function AdminShell({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNav = ADMIN_NAV.filter((item) => hasMinimumRole(profile.role, item.minRole));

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
          <Link href="/admin" className="flex items-center gap-2 font-bold text-white">
            <span className="w-7 h-7 rounded-sm bg-brand-red flex items-center justify-center text-xs font-extrabold">
              VN
            </span>
            <span className="bengali-heading text-base tracking-tight">Vantage CMS</span>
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
          const active =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-sm text-sm font-medium transition-colors',
                active
                  ? 'bg-brand-red text-white'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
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
          {!collapsed && <span>লগআউট</span>}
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
        <header className="h-14 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-sm border border-gray-200 text-gray-700"
              aria-label="Open admin menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-gray-700">
              ভ্যান্টেজ নিউজ এডিটোরিয়াল প্যানেল
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/posts/new"
              className="px-3 py-1.5 bg-brand-red hover:bg-brand-redHover text-white text-xs font-semibold rounded-sm transition-colors"
            >
              + নতুন সংবাদ
            </Link>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 text-xs font-medium text-navy-900 hover:text-brand-red border border-gray-200 px-2.5 py-1.5 rounded-sm bg-gray-50"
            >
              <span>ওয়েবসাইট দেখুন</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
