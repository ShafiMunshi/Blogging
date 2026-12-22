import { redirect } from 'next/navigation';
import { createServerSupabaseClient, createServiceRoleClient } from '@/lib/supabase/server';
import { hasMinimumRole } from '@/lib/auth/permissions';
import type { Profile, UserRole } from '@/types/database';

export async function getCurrentUserProfile(): Promise<Profile | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (error || !profile || !profile.is_active) return null;
  return profile as Profile;
}

export async function requireAdminPageAccess(minRole: UserRole = 'author'): Promise<Profile> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    redirect('/admin/login');
  }
  if (!hasMinimumRole(profile.role, minRole)) {
    redirect('/admin?error=forbidden');
  }
  return profile;
}

export async function requireApiAuth(
  minRole: UserRole = 'author'
): Promise<{ profile: Profile } | { error: string; status: number }> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    return { error: 'Unauthorized. Please sign in.', status: 401 };
  }
  if (!hasMinimumRole(profile.role, minRole)) {
    return { error: 'Forbidden. Insufficient permissions.', status: 403 };
  }
  return { profile };
}

export async function writeAuditLog(params: {
  actorId: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    const adminClient = createServiceRoleClient();
    const client = adminClient ?? (await createServerSupabaseClient());
    if (!client) return;

    await client.from('audit_logs').insert({
      actor_id: params.actorId,
      actor_email: params.actorEmail ?? null,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      metadata: params.metadata ?? {},
    });
  } catch (err) {
    console.error('[AuditLog] Failed to write audit log:', err);
  }
}
