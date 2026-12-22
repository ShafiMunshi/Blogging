import Link from 'next/link';
import {
  Clock,
  Eye,
  FileEdit,
  FolderTree,
  Mail,
  Newspaper,
  Users,
  Video,
} from 'lucide-react';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { formatBengaliDate, toBengaliDigits } from '@/lib/utils/bangla';
import { Badge, Card } from '@/components/ui/badge';

export default async function AdminDashboardPage() {
  const supabase = await createServerSupabaseClient();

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
    { label: 'প্রকাশিত সংবাদ', value: stats.published, icon: Newspaper, color: 'text-emerald-600' },
    { label: 'খসড়া (Draft)', value: stats.drafts, icon: FileEdit, color: 'text-amber-600' },
    { label: 'নির্ধারিত (Scheduled)', value: stats.scheduled, icon: Clock, color: 'text-blue-600' },
    { label: 'মোট ভিউ', value: stats.totalViews, icon: Eye, color: 'text-brand-red' },
    { label: 'বিভাগসমূহ', value: stats.categories, icon: FolderTree, color: 'text-navy-800' },
    { label: 'লেখক / প্রতিবেদক', value: stats.authors, icon: Users, color: 'text-indigo-600' },
    { label: 'ভিডিও সংবাদ', value: stats.videos, icon: Video, color: 'text-purple-600' },
    { label: 'নিউজলেটার সাবস্ক্রাইবার', value: stats.subscribers, icon: Mail, color: 'text-teal-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="bengali-heading text-2xl font-bold text-navy-900">ড্যাশবোর্ড ওভারভিউ</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            ভ্যান্টেজ নিউজের রিয়েল-টাইম প্রকাশনা ও পাঠক পরিসংখ্যান
          </p>
        </div>
        <Link
          href="/admin/posts/new"
          className="px-4 py-2 bg-brand-red hover:bg-brand-redHover text-white text-xs font-semibold rounded-sm"
        >
          + নতুন সংবাদ লিখুন
        </Link>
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
                  {toBengaliDigits(item.value)}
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
          <h2 className="bengali-heading text-base font-bold text-navy-900">সাম্প্রতিক সংবাদসমূহ</h2>
          <Link href="/admin/posts" className="text-xs font-semibold text-brand-red hover:underline">
            সব সংবাদ দেখুন →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs text-gray-600 uppercase border-b border-gray-200">
              <tr>
                <th className="px-5 py-3">শিরোনাম</th>
                <th className="px-5 py-3">অবস্থা</th>
                <th className="px-5 py-3">ভিউ</th>
                <th className="px-5 py-3">তারিখ</th>
                <th className="px-5 py-3 text-right">অ্যাকশন</th>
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
                    <td className="px-5 py-3 text-gray-600">{toBengaliDigits(post.view_count)}</td>
                    <td className="px-5 py-3 text-xs text-gray-500">
                      {formatBengaliDate(post.published_at || post.created_at)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        className="text-xs font-semibold text-navy-900 hover:text-brand-red"
                      >
                        সম্পাদনা
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-gray-500 text-xs">
                    এখনো কোনো সংবাদ তৈরি করা হয়নি।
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
