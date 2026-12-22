import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';
import { authorSchema } from '@/lib/validation/schemas';
import { generateSlug } from '@/lib/utils/bangla';
import { revalidateSiteContent } from '@/lib/cache/revalidate';

export async function GET() {
  const auth = await requireApiAuth('author');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { data, error } = await supabase
    .from('authors')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ authors: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth('editor');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await request.json();
    const parsed = authorSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid data' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

    const slug = parsed.data.slug ? generateSlug(parsed.data.slug) : generateSlug(parsed.data.name, 'author');
    const { data, error } = await supabase
      .from('authors')
      .insert({ ...parsed.data, slug, email: parsed.data.email || null })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await writeAuditLog({
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      action: 'author.create',
      entityType: 'author',
      entityId: data.id,
      metadata: { name: data.name },
    });

    revalidateSiteContent([`/author/${data.slug}`]);
    return NextResponse.json({ author: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
