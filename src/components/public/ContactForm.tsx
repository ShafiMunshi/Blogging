'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setFeedback('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setFeedback(data.error || 'বার্তা পাঠানো যায়নি।');
        return;
      }
      setStatus('success');
      setFeedback('আপনার বার্তা সফলভাবে পাঠানো হয়েছে। আমরা শীঘ্রই যোগাযোগ করব।');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch {
      setStatus('error');
      setFeedback('নেটওয়ার্ক ত্রুটি হয়েছে।');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="contact-name">আপনার নাম *</Label>
          <Input
            id="contact-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="পূর্ণ নাম লিখুন"
          />
        </div>
        <div>
          <Label htmlFor="contact-email">ইমেইল ঠিকানা *</Label>
          <Input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="contact-subject">বিষয় *</Label>
        <Input
          id="contact-subject"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="বার্তার বিষয়"
        />
      </div>

      <div>
        <Label htmlFor="contact-message">বিস্তারিত বার্তা *</Label>
        <Textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="আপনার মতামত, সংবাদ টিপস বা বিজ্ঞাপন সংক্রান্ত তথ্য লিখুন..."
        />
      </div>

      {status === 'success' && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}
      {status === 'error' && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-sm rounded-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <Button type="submit" variant="destructive" size="lg" disabled={status === 'loading'}>
        <Send className="w-4 h-4" />
        <span>{status === 'loading' ? 'পাঠানো হচ্ছে...' : 'বার্তা পাঠান'}</span>
      </Button>
    </form>
  );
}
