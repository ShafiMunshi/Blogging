import React from 'react';
import { requireAdminPageAccess } from '@/lib/auth/server';
import { getWebsiteSettings } from '@/features/public/queries';
import { AdminShell } from '@/components/admin/AdminShell';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [profile, settings] = await Promise.all([
    requireAdminPageAccess('author'),
    getWebsiteSettings(),
  ]);
  return (
    <AdminShell profile={profile} branding={settings.branding}>
      {children}
    </AdminShell>
  );
}
