import { cookies } from 'next/headers';
import { DEFAULT_LOCALE, LOCALE_COOKIE, normalizeLocale, type Locale } from './config';

export async function getServerLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(LOCALE_COOKIE)?.value;
    if (!raw) return DEFAULT_LOCALE;
    return normalizeLocale(raw);
  } catch {
    return DEFAULT_LOCALE;
  }
}
