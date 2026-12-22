'use client';

import React, { useEffect, useState } from 'react';
import type { AuditLog } from '@/types/database';
import { Badge, Card } from '@/components/ui/badge';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);

  useEffect(() => {
    fetch('/api/admin/audit-logs')
      .then((r) => r.json())
      .then((d) => setLogs(d.logs ?? []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="bengali-heading text-2xl font-bold text-navy-900">অ্যাডমিন অডিট লগ</h1>
        <p className="text-xs text-gray-500">
          সংবাদ প্রকাশ, মুছে ফেলা, রোল পরিবর্তন ও সেটিংস আপডেটের অপরিবর্তনীয় ইতিহাস
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-xs text-gray-600 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">সময়</th>
                <th className="px-4 py-3">অ্যাক্টর</th>
                <th className="px-4 py-3">অ্যাকশন</th>
                <th className="px-4 py-3">এনটিটি</th>
                <th className="px-4 py-3">বিস্তারিত</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-gray-800">
                    {log.actor_email || 'system'}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="navy">{log.action}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">{log.entity_type}</td>
                  <td className="px-4 py-3 text-xs text-gray-500 max-w-xs truncate">
                    {JSON.stringify(log.metadata)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
