import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';

export async function GET(request: Request) {
  const auth = await requireApiAuth('admin');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { searchParams } = new URL(request.url);
  const format = searchParams.get('format');
  const status = searchParams.get('status') || '';
  const q = searchParams.get('q')?.trim() || '';

  let query = supabase
    .from('newsletter_subscribers')
    .select('*')
    .order('subscribed_at', { ascending: false });

  if (status && ['active', 'unsubscribed', 'bounced'].includes(status)) {
    query = query.eq('status', status);
  }
  if (q) {
    query = query.ilike('email', `%${q.replace(/[%_]/g, '')}%`);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (format === 'csv') {
    const header = 'email,name,status,subscribed_at,unsubscribed_at\n';
    const rows = (data ?? [])
      .map(
        (s) =>
          `"${(s.email || '').replace(/"/g, '""')}","${(s.name || '').replace(/"/g, '""')}","${s.status}","${s.subscribed_at}","${s.unsubscribed_at || ''}"`
      )
      .join('\n');

    return new NextResponse(header + rows, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="vantage-news-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  return NextResponse.json({ subscribers: data ?? [] });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth('admin');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const body = await request.json();
  const { id, status } = body as { id?: string; status?: 'active' | 'unsubscribed' | 'bounced' };
  if (!id || !status) return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });

  const { data, error } = await supabase
    .from('newsletter_subscribers')
    .update({
      status,
      unsubscribed_at: status === 'unsubscribed' ? new Date().toISOString() : null,
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ subscriber: data });
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth('admin');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { error } = await supabase.from('newsletter_subscribers').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await writeAuditLog({
    actorId: auth.profile.id,
    actorEmail: auth.profile.email,
    action: 'subscriber.delete',
    entityType: 'newsletter_subscriber',
    entityId: id,
  });

  return NextResponse.json({ success: true });
}
