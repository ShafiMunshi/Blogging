'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import { useLocale } from '@/lib/i18n/LocaleProvider';
import { cn } from '@/lib/utils/cn';

interface LanguageSwitcherProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export function LanguageSwitcher({ variant = 'light', className }: LanguageSwitcherProps) {
  const { locale, setLocale } = useLocale();

  const isDark = variant === 'dark';

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={cn(
        'inline-flex items-center rounded-sm border p-0.5 text-[11px] font-semibold',
        isDark
          ? 'border-white/20 bg-white/10 text-gray-200'
          : 'border-gray-200 bg-gray-100 text-gray-700',
        className
      )}
    >
      <Globe className={cn('w-3 h-3 mx-1.5 shrink-0', isDark ? 'text-gray-300' : 'text-gray-500')} />
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={cn(
          'px-2 py-0.5 rounded-sm transition-colors',
          locale === 'en'
            ? 'bg-brand-red text-white shadow-sm'
            : isDark
            ? 'hover:text-white'
            : 'hover:text-navy-900'
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale('bn')}
        aria-pressed={locale === 'bn'}
        className={cn(
          'px-2 py-0.5 rounded-sm transition-colors',
          locale === 'bn'
            ? 'bg-brand-red text-white shadow-sm'
            : isDark
            ? 'hover:text-white'
            : 'hover:text-navy-900'
        )}
      >
        বাংলা
      </button>
    </div>
  );
}
