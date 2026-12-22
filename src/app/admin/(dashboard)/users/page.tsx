'use client';

import React, { useEffect, useState } from 'react';
import type { Profile, UserRole } from '@/types/database';
import { Badge, Card } from '@/components/ui/badge';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [error, setError] = useState('');

  const load = async () => {
    const res = await fetch('/api/admin/users');
    const data = await res.json();
    setUsers(data.users ?? []);
  };

  useEffect(() => {
    load();
  }, []);

  const updateUser = async (id: string, patch: { role: UserRole; is_active: boolean }) => {
    setError('');
    const res = await fetch(`/api/admin/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || 'আপডেট ব্যর্থ হয়েছে।');
      return;
    }
    load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="bengali-heading text-2xl font-bold text-navy-900">ইউজার ও রোল ব্যবস্থাপনা</h1>
        <p className="text-xs text-gray-500">
          Super Admin, Admin, Editor এবং Author অনুমতি সার্ভার ও ডাটাবেস পর্যায়ে প্রয়োগ করা হয়।
        </p>
      </div>

      {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

      <Card className="overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs text-gray-600 uppercase border-b border-gray-200">
            <tr>
              <th className="px-4 py-3">নাম ও ইমেইল</th>
              <th className="px-4 py-3">রোল</th>
              <th className="px-4 py-3">অবস্থা</th>
              <th className="px-4 py-3 text-right">সক্রিয়/নিষ্ক্রিয়</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <p className="font-semibold text-gray-900">{u.full_name || '—'}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) =>
                      updateUser(u.id, { role: e.target.value as UserRole, is_active: u.is_active })
                    }
                    className="h-8 px-2 border border-gray-300 rounded-sm text-xs bg-white"
                  >
                    <option value="super_admin">Super Admin</option>
                    <option value="admin">Admin</option>
                    <option value="editor">Editor</option>
                    <option value="author">Author</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <Badge variant={u.is_active ? 'green' : 'default'}>
                    {u.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => updateUser(u.id, { role: u.role, is_active: !u.is_active })}
                    className="text-xs font-semibold text-navy-900 hover:text-brand-red"
                  >
                    {u.is_active ? 'নিষ্ক্রিয় করুন' : 'সক্রিয় করুন'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
