import { notFound } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireAdminPageAccess } from '@/lib/auth/server';
import { getWebsiteSettings } from '@/features/public/queries';
import { PostEditorForm } from '@/components/admin/PostEditorForm';
import type { Author, Category, Post } from '@/types/database';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: Props) {
  const { id } = await params;
  const [profile, settings, supabase] = await Promise.all([
    requireAdminPageAccess('author'),
    getWebsiteSettings(),
    createServerSupabaseClient(),
  ]);

  if (!supabase) notFound();

  const [postRes, catRes, authRes] = await Promise.all([
    supabase.from('posts').select(`*, post_tags(tag:tags(name))`).eq('id', id).single(),
    supabase.from('categories').select('*').order('display_order', { ascending: true }),
    supabase.from('authors').select('*').order('name', { ascending: true }),
  ]);

  if (!postRes.data) notFound();

  const tagNames = Array.isArray(postRes.data.post_tags)
    ? (postRes.data.post_tags as Array<{ tag?: { name: string } | null }>)
        .map((pt) => pt.tag?.name)
        .filter((n): n is string => Boolean(n))
    : [];

  return (
    <PostEditorForm
      initialPost={{ ...(postRes.data as unknown as Post), tagNames }}
      categories={(catRes.data ?? []) as Category[]}
      authors={(authRes.data ?? []) as Author[]}
      userRole={profile.role}
      timezone={settings.general.timezone}
    />
  );
}
