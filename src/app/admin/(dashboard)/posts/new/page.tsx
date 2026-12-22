import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireAdminPageAccess } from '@/lib/auth/server';
import { getWebsiteSettings } from '@/features/public/queries';
import { PostEditorForm } from '@/components/admin/PostEditorForm';
import type { Author, Category } from '@/types/database';

export default async function NewPostPage() {
  const [profile, settings, supabase] = await Promise.all([
    requireAdminPageAccess('author'),
    getWebsiteSettings(),
    createServerSupabaseClient(),
  ]);

  let categories: Category[] = [];
  let authors: Author[] = [];

  if (supabase) {
    const [catRes, authRes] = await Promise.all([
      supabase.from('categories').select('*').order('display_order', { ascending: true }),
      supabase.from('authors').select('*').eq('is_active', true).order('name', { ascending: true }),
    ]);
    categories = (catRes.data ?? []) as Category[];
    authors = (authRes.data ?? []) as Author[];
  }

  return (
    <PostEditorForm
      categories={categories}
      authors={authors}
      userRole={profile.role}
      timezone={settings.general.timezone}
    />
  );
}
