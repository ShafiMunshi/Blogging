import Link from 'next/link';
import {
  Clock,
  Eye,
  FileEdit,
  FolderTree,
  Mail,
  Newspaper,
  Settings,
  Users,
  Video,
} from 'lucide-react';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getServerLocale } from '@/lib/i18n/server';
import {
  formatLocalizedDate,
  formatLocalizedNumber,
  getTranslations,
} from '@/lib/i18n/translations';
import { Badge, Card } from '@/components/ui/badge';

export default async function AdminDashboardPage() {
  const [supabase, locale] = await Promise.all([createServerSupabaseClient(), getServerLocale()]);
  const t = getTranslations(locale);
  const d = t.admin.dashboard;

  let stats = {
    published: 0,
    drafts: 0,
    scheduled: 0,
    categories: 0,
    authors: 0,
    videos: 0,
    subscribers: 0,
    totalViews: 0,
  };

  let recentPosts: Array<{
    id: string;
    title: string;
    slug: string;
    status: string;
    view_count: number;
    published_at: string | null;
    created_at: string;
  }> = [];

  if (supabase) {
    const [
      pubRes,
      draftRes,
      schedRes,
      catRes,
      authRes,
      vidRes,
      subRes,
      viewsRes,
      recentRes,
    ] = await Promise.all([
      supabase.from('posts').select('id', { count: 'exact', head: true }).eq('status', 'published').is('deleted_at', null),
      supabase.from('posts').select('id', { count: 'exact', head: true }).eq('status', 'draft').is('deleted_at', null),
      supabase.from('posts').select('id', { count: 'exact', head: true }).eq('status', 'scheduled').is('deleted_at', null),
      supabase.from('categories').select('id', { count: 'exact', head: true }),
      supabase.from('authors').select('id', { count: 'exact', head: true }),
      supabase.from('videos').select('id', { count: 'exact', head: true }).is('deleted_at', null),
      supabase.from('newsletter_subscribers').select('id', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('posts').select('view_count').is('deleted_at', null),
      supabase
        .from('posts')
        .select('id, title, slug, status, view_count, published_at, created_at')
        .is('deleted_at', null)
        .order('created_at', { ascending: false })
        .limit(8),
    ]);

    const totalViews = (viewsRes.data ?? []).reduce(
      (sum, row) => sum + Number(row.view_count || 0),
      0
    );

    stats = {
      published: pubRes.count ?? 0,
      drafts: draftRes.count ?? 0,
      scheduled: schedRes.count ?? 0,
      categories: catRes.count ?? 0,
      authors: authRes.count ?? 0,
      videos: vidRes.count ?? 0,
      subscribers: subRes.count ?? 0,
      totalViews,
    };

    recentPosts = (recentRes.data ?? []) as typeof recentPosts;
  }

  const cards = [
    { label: d.publishedPosts, value: stats.published, icon: Newspaper, color: 'text-emerald-600' },
    { label: d.drafts, value: stats.drafts, icon: FileEdit, color: 'text-amber-600' },
    { label: d.scheduled, value: stats.scheduled, icon: Clock, color: 'text-blue-600' },
    { label: d.totalViews, value: stats.totalViews, icon: Eye, color: 'text-brand-red' },
    { label: d.categories, value: stats.categories, icon: FolderTree, color: 'text-navy-800' },
    { label: d.authors, value: stats.authors, icon: Users, color: 'text-indigo-600' },
    { label: d.videos, value: stats.videos, icon: Video, color: 'text-purple-600' },
    { label: d.subscribers, value: stats.subscribers, icon: Mail, color: 'text-teal-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="bengali-heading text-2xl font-bold text-navy-900">{d.title}</h1>
          <p className="text-xs text-gray-500 mt-0.5">{d.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/settings"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-gray-50 text-navy-900 border border-gray-300 text-xs font-semibold rounded-sm transition-colors"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>{d.quickBrandingCta}</span>
          </Link>
          <Link
            href="/admin/posts/new"
            className="px-4 py-2 bg-brand-red hover:bg-brand-redHover text-white text-xs font-semibold rounded-sm"
          >
            {t.admin.newArticleFull}
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-gray-500">{item.label}</p>
                <p className="text-2xl font-bold text-navy-900 mt-1">
                  {formatLocalizedNumber(item.value, locale)}
                </p>
              </div>
              <span className={`p-2.5 rounded-sm bg-gray-50 border border-gray-100 ${item.color}`}>
                <Icon className="w-5 h-5" />
              </span>
            </Card>
          );
        })}
      </div>

      {/* Recent Articles Table */}
      <Card className="overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between">
          <h2 className="bengali-heading text-base font-bold text-navy-900">{d.recentArticles}</h2>
          <Link href="/admin/posts" className="text-xs font-semibold text-brand-red hover:underline">
            {d.viewAllPosts}
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs text-gray-600 uppercase border-b border-gray-200">
              <tr>
                <th className="px-5 py-3">{t.common.title}</th>
                <th className="px-5 py-3">{t.common.status}</th>
                <th className="px-5 py-3">{t.common.views}</th>
                <th className="px-5 py-3">{t.common.date}</th>
                <th className="px-5 py-3 text-right">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentPosts.length > 0 ? (
                recentPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium text-gray-900 max-w-md truncate">
                      {post.title}
                    </td>
                    <td className="px-5 py-3">
                      <Badge
                        variant={
                          post.status === 'published'
                            ? 'green'
                            : post.status === 'scheduled'
                            ? 'navy'
                            : 'amber'
                        }
                      >
                        {post.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-gray-600">
                      {formatLocalizedNumber(post.view_count, locale)}
                    </td>
                    <td className="px-5 py-3 text-xs text-gray-500">
                      {formatLocalizedDate(post.published_at || post.created_at, locale)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        className="text-xs font-semibold text-navy-900 hover:text-brand-red"
                      >
                        {t.common.edit}
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-500 text-xs">
                    {d.noPostsYet}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
