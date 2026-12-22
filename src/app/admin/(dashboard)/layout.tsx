import React from 'react';
import { requireAdminPageAccess } from '@/lib/auth/server';
import { AdminShell } from '@/components/admin/AdminShell';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireAdminPageAccess('author');
  return <AdminShell profile={profile}>{children}</AdminShell>;
}
