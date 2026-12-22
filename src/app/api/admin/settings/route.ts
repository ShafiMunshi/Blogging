import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';
import { getWebsiteSettings } from '@/features/public/queries';
import { revalidateSiteContent } from '@/lib/cache/revalidate';

const ALLOWED_KEYS = new Set(['branding', 'appearance', 'general', 'social', 'homepage', 'seo']);

export async function GET() {
  const auth = await requireApiAuth('admin');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const settings = await getWebsiteSettings();
  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  const auth = await requireApiAuth('admin');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const rows = Object.entries(body)
      .filter(([key]) => ALLOWED_KEYS.has(key))
      .map(([key, value]) => ({
        key,
        value: value ?? {},
        is_public: true,
        updated_by: auth.profile.id,
      }));

    if (rows.length === 0) {
      return NextResponse.json({ error: 'No valid settings keys provided' }, { status: 400 });
    }

    const { error } = await supabase
      .from('website_settings')
      .upsert(rows, { onConflict: 'key' });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await writeAuditLog({
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      action: 'settings.update',
      entityType: 'website_settings',
      metadata: { updatedKeys: rows.map((r) => r.key) },
    });

    revalidateSiteContent();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
