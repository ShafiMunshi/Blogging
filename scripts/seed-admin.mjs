import { createClient } from '@supabase/supabase-js';

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!rawUrl || !serviceKey || !anonKey) {
  console.error('Missing Supabase environment variables in .env');
  process.exit(1);
}

const baseUrl = new URL(rawUrl).origin;
const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@vantagenews.com';
const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@2026!';
const adminName = process.env.SEED_ADMIN_NAME || 'Chief Editor';

const adminClient = createClient(baseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function main() {
  // 1. Check if admin user already exists
  const { data: listData, error: listErr } = await adminClient.auth.admin.listUsers();
  if (listErr) throw listErr;

  let user = listData.users.find((u) => u.email?.toLowerCase() === adminEmail.toLowerCase());

  if (user) {
    console.log(`User ${adminEmail} already exists (${user.id}). Updating password and confirming email...`);
    const { data: updated, error: updateErr } = await adminClient.auth.admin.updateUserById(user.id, {
      password: adminPassword,
      email_confirm: true,
      user_metadata: { full_name: adminName },
    });
    if (updateErr) throw updateErr;
    user = updated.user;
  } else {
    console.log(`Creating super_admin user ${adminEmail}...`);
    const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: { full_name: adminName },
    });
    if (createErr) throw createErr;
    user = created.user;
  }

  // 2. Upsert/promote profile to super_admin
  const { data: profile, error: profErr } = await adminClient
    .from('profiles')
    .upsert(
      {
        id: user.id,
        email: adminEmail,
        full_name: adminName,
        role: 'super_admin',
        is_active: true,
      },
      { onConflict: 'id' }
    )
    .select('id, email, full_name, role, is_active')
    .single();

  if (profErr) throw profErr;
  console.log('Seeded profile:', profile);

  // Also promote existing superadmin@mail.com if present and still at author role
  const existingSuper = listData.users.find((u) => u.email?.toLowerCase() === 'superadmin@mail.com');
  if (existingSuper) {
    await adminClient
      .from('profiles')
      .update({ role: 'super_admin', is_active: true })
      .eq('id', existingSuper.id);
    console.log('Promoted existing superadmin@mail.com to super_admin.');
  }

  // 3. Verify login via public anon key (exact same flow as /admin/login)
  const publicClient = createClient(baseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: signInData, error: signInErr } = await publicClient.auth.signInWithPassword({
    email: adminEmail,
    password: adminPassword,
  });

  if (signInErr) throw signInErr;

  const { data: authedProfile, error: authedProfErr } = await publicClient
    .from('profiles')
    .select('id, email, full_name, role, is_active')
    .eq('id', signInData.user.id)
    .single();

  if (authedProfErr) throw authedProfErr;

  console.log('Verified login + RLS profile read:', authedProfile);
}

main().catch((err) => {
  console.error('Seed admin failed:', err);
  process.exit(1);
});
