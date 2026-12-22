'use client';

import React, { useState } from 'react';
import { CheckCircle2, Mail, AlertCircle } from 'lucide-react';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('loading');
    setMessage('');

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus('error');
        setMessage(data.error || 'সাবস্ক্রিপশন সম্পন্ন করা যায়নি।');
        return;
      }

      setStatus('success');
      setMessage(data.message || 'সফলভাবে নিউজলেটারে যুক্ত হয়েছেন।');
      setEmail('');
    } catch {
      setStatus('error');
      setMessage('নেটওয়ার্ক ত্রুটি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।');
    }
  };

  return (
    <section className="bg-navy-900 border-t border-white/10 text-white py-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-navy-800/80 border border-white/10 rounded-sm p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-400 mb-2">
              <Mail className="w-4 h-4" />
              <span>দৈনিক নিউজলেটার</span>
            </div>
            <h2 className="bengali-heading text-xl sm:text-2xl font-bold text-white">
              সকালের প্রধান খবর সরাসরি আপনার ইমেইলে পান
            </h2>
            <p className="text-sm text-gray-300 mt-1.5">
              কোনো স্প্যাম নয়—শুধুমাত্র দিনের গুরুত্বপূর্ণ জাতীয়, আন্তর্জাতিক ও অর্থনীতির বাছাইকৃত সংবাদ।
            </p>
          </div>

          <div className="w-full lg:w-auto lg:min-w-[400px]">
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="আপনার ইমেইল ঠিকানা লিখুন"
                aria-label="Email address"
                className="flex-1 h-11 px-4 rounded-sm bg-white text-gray-900 text-sm placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-red"
              />
              <button
                type="submit"
                disabled={status === 'loading'}
                className="h-11 px-6 rounded-sm bg-brand-red hover:bg-brand-redHover text-white text-sm font-bold transition-colors disabled:opacity-60 shrink-0"
              >
                {status === 'loading' ? 'অপেক্ষা করুন...' : 'সাবস্ক্রাইব করুন'}
              </button>
            </form>

            {status === 'success' && (
              <p className="mt-2.5 text-xs text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{message}</span>
              </p>
            )}
            {status === 'error' && (
              <p className="mt-2.5 text-xs text-red-300 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{message}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
