import * as React from 'react';
import { cn } from '@/lib/utils/cn';

export function Badge({
  className,
  variant = 'default',
  style,
  children,
}: {
  className?: string;
  variant?: 'default' | 'red' | 'navy' | 'green' | 'amber' | 'outline';
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    red: 'bg-brand-red text-white',
    navy: 'bg-navy-900 text-white',
    green: 'bg-emerald-100 text-emerald-800',
    amber: 'bg-amber-100 text-amber-900',
    outline: 'border border-gray-300 text-gray-700 bg-white',
  };

  return (
    <span
      style={style}
      className={cn(
        'inline-flex items-center rounded-sm px-2 py-0.5 text-[11px] font-semibold tracking-wide',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('rounded-sm border border-gray-200 bg-white shadow-sm', className)}>
      {children}
    </div>
  );
}
