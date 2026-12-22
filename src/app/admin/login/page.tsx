'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, AlertCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';

export default function AdminLoginPage() {
  const router = useRouter();
  const { t } = useLocale();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message || t.admin.loginInvalid);
        setLoading(false);
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t.admin.loginConfigError);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-sm shadow-2xl border border-gray-200 overflow-hidden">
        <div className="bg-navy-950 px-6 py-5 text-white border-b-4 border-brand-red flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-sm bg-brand-red flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-white" />
            </span>
            <div>
              <h1 className="bengali-heading text-xl font-bold">{t.admin.cmsTitle}</h1>
              <p className="text-xs text-gray-300">{t.admin.loginSubtitle}</p>
            </div>
          </div>
          <LanguageSwitcher variant="dark" />
        </div>

        <form onSubmit={handleLogin} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <Label htmlFor="login-email">{t.admin.emailLabel}</Label>
            <Input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@vantagenews.com"
            />
          </div>

          <div>
            <Label htmlFor="login-password">{t.admin.passwordLabel}</Label>
            <Input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          <Button type="submit" variant="destructive" className="w-full h-10" disabled={loading}>
            {loading ? t.admin.verifying : t.admin.loginButton}
          </Button>

          <div className="pt-3 border-t border-gray-100 text-center">
            <Link href="/" className="text-xs text-gray-500 hover:text-navy-900">
              {t.admin.backToSite}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
