'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import type { NewsletterSubscriber } from '@/types/database';
import { formatBengaliDate } from '@/lib/utils/bangla';
import { Badge, Card } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function AdminNewsletterPage() {
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (status) params.set('status', status);
    const res = await fetch(`/api/admin/newsletter?${params.toString()}`);
    const data = await res.json();
    setSubscribers(data.subscribers ?? []);
  }, [q, status]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleStatus = async (sub: NewsletterSubscriber) => {
    const nextStatus = sub.status === 'active' ? 'unsubscribed' : 'active';
    await fetch('/api/admin/newsletter', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: sub.id, status: nextStatus }),
    });
    load();
  };

  const removeSub = async (id: string) => {
    if (!window.confirm('সাবস্ক্রাইবারটি মুছে ফেলতে চান?')) return;
    await fetch(`/api/admin/newsletter?id=${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="bengali-heading text-2xl font-bold text-navy-900">নিউজলেটার সাবস্ক্রাইবার</h1>
        <a href="/api/admin/newsletter?format=csv">
          <Button variant="default">
            <Download className="w-4 h-4" />
            <span>CSV এক্সপোর্ট</span>
          </Button>
        </a>
      </div>

      <Card className="p-4 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ইমেইল খুঁজুন..." className="pl-9" />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-9 px-3 border border-gray-300 rounded-sm text-sm bg-white"
        >
          <option value="">সব অবস্থা</option>
          <option value="active">সক্রিয়</option>
          <option value="unsubscribed">আনসাবস্ক্রাইবড</option>
        </select>
      </Card>

      <Card className="overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs text-gray-600 uppercase border-b border-gray-200">
            <tr>
              <th className="px-4 py-3">ইমেইল</th>
              <th className="px-4 py-3">অবস্থা</th>
              <th className="px-4 py-3">যুক্ত হওয়ার তারিখ</th>
              <th className="px-4 py-3 text-right">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {subscribers.map((s) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{s.email}</td>
                <td className="px-4 py-3">
                  <Badge variant={s.status === 'active' ? 'green' : 'default'}>{s.status}</Badge>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">{formatBengaliDate(s.subscribed_at)}</td>
                <td className="px-4 py-3 text-right space-x-3">
                  <button
                    type="button"
                    onClick={() => toggleStatus(s)}
                    className="text-xs font-semibold text-navy-900 hover:text-brand-red"
                  >
                    {s.status === 'active' ? 'আনসাবস্ক্রাইব' : 'পুনরায় সক্রিয়'}
                  </button>
                  <button type="button" onClick={() => removeSub(s.id)} className="text-gray-500 hover:text-brand-red">
                    <Trash2 className="w-4 h-4 inline" />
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
