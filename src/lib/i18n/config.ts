export type Locale = 'en' | 'bn';

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_COOKIE = 'vantage_locale';

export function normalizeLocale(value: string | null | undefined): Locale {
  return value === 'bn' ? 'bn' : 'en';
}
