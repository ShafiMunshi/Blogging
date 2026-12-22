import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';
import { canAssignRole } from '@/lib/auth/permissions';
import { userRoleUpdateSchema } from '@/lib/validation/schemas';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth('admin');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = userRoleUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid data' }, { status: 400 });
    }

    if (!canAssignRole(auth.profile.role, parsed.data.role)) {
      return NextResponse.json(
        { error: 'আপনি এই ভূমিকা (Role) বরাদ্দ করার অনুমতি রাখেন না।' },
        { status: 403 }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

    const { data, error } = await supabase
      .from('profiles')
      .update({
        role: parsed.data.role,
        ...(parsed.data.is_active !== undefined ? { is_active: parsed.data.is_active } : {}),
        ...(parsed.data.full_name !== undefined ? { full_name: parsed.data.full_name } : {}),
      })
      .eq('id', id)
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await writeAuditLog({
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      action: 'user.role_update',
      entityType: 'profile',
      entityId: id,
      metadata: { role: parsed.data.role, is_active: parsed.data.is_active },
    });

    return NextResponse.json({ user: data });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
