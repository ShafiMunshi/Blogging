const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const;

const BENGALI_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
] as const;

const BENGALI_WEEKDAYS = [
  'রবিবার',
  'সোমবার',
  'মঙ্গলবার',
  'বুধবার',
  'বৃহস্পতিবার',
  'শুক্রবার',
  'শনিবার',
] as const;

export function toBengaliDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit);
}

/**
 * Formats an ISO UTC timestamp in Bengali using the configured IANA timezone.
 */
export function formatBengaliDate(
  dateInput: string | Date | null | undefined,
  timezone = 'Asia/Dhaka',
  options?: { includeWeekday?: boolean; includeTime?: boolean }
): string {
  if (!dateInput) return '';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '';

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const year = get('year');
  const monthIdx = Math.max(0, Math.min(11, Number(get('month')) - 1));
  const day = Number(get('day'));
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  const weekdayIdx = weekdayMap[get('weekday')] ?? 0;

  const base = `${toBengaliDigits(day)} ${BENGALI_MONTHS[monthIdx]} ${toBengaliDigits(year)}`;
  const withWeekday = options?.includeWeekday ? `${BENGALI_WEEKDAYS[weekdayIdx]}, ${base}` : base;

  if (options?.includeTime) {
    const hour = get('hour');
    const minute = get('minute');
    return `${withWeekday}, ${toBengaliDigits(hour)}:${toBengaliDigits(minute)}`;
  }

  return withWeekday;
}

export function formatEnglishDate(
  dateInput: string | Date | null | undefined,
  timezone = 'Asia/Dhaka'
): string {
  if (!dateInput) return '';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/**
 * Generates a clean URL slug supporting both English and Bengali Unicode characters.
 */
export function generateSlug(input: string, fallbackPrefix = 'news'): string {
  const cleaned = input
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/['"`’‘“”.,:;!?()[\]{}<>@#$%^&*+=~|\\/_]+/g, ' ')
    .replace(/[^\p{L}\p{M}\p{N}\s-]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);

  if (!cleaned) {
    return `${fallbackPrefix}-${Date.now()}`;
  }
  return cleaned;
}

/**
 * Estimates reading time in minutes for Bengali/English HTML or plain text.
 */
export function calculateReadingTime(htmlOrText: string): number {
  const plainText = htmlOrText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!plainText) return 1;
  const wordCount = plainText.split(' ').length;
  return Math.max(1, Math.ceil(wordCount / 180));
}

/**
 * Converts a UTC ISO string into a `datetime-local` input value in the given timezone.
 */
export function utcToLocalInputValue(
  utcIso: string | null | undefined,
  timezone = 'Asia/Dhaka'
): string {
  if (!utcIso) return '';
  const date = new Date(utcIso);
  if (Number.isNaN(date.getTime())) return '';

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  const hour = get('hour') === '24' ? '00' : get('hour');
  return `${get('year')}-${get('month')}-${get('day')}T${hour}:${get('minute')}`;
}

/**
 * Sanitizes custom HTML (e.g., advertisements or rich text) to prevent XSS.
 */
export function sanitizeHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  return rawHtml
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b(?![^>]*src=["']https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com|player\.vimeo\.com)\/)[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<(object|embed|form|input|button|meta|link|base)\b[^>]*>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, 'blocked:')
    .replace(/data\s*:\s*text\/html/gi, 'blocked:');
}

/**
 * Extracts YouTube or Vimeo embed URLs safely.
 */
export function getVideoEmbedUrl(url: string, provider: 'youtube' | 'vimeo' | 'upload'): string | null {
  if (!url) return null;
  if (provider === 'upload') return url;

  try {
    const parsed = new URL(url);
    if (provider === 'youtube') {
      if (parsed.hostname.includes('youtu.be')) {
        const id = parsed.pathname.replace(/^\//, '').split('/')[0];
        return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
      }
      if (parsed.hostname.includes('youtube.com')) {
        const v = parsed.searchParams.get('v');
        if (v) return `https://www.youtube-nocookie.com/embed/${v}`;
        const embedMatch = parsed.pathname.match(/\/embed\/([^/?]+)/);
        if (embedMatch?.[1]) return `https://www.youtube-nocookie.com/embed/${embedMatch[1]}`;
        const shortsMatch = parsed.pathname.match(/\/shorts\/([^/?]+)/);
        if (shortsMatch?.[1]) return `https://www.youtube-nocookie.com/embed/${shortsMatch[1]}`;
      }
    }
    if (provider === 'vimeo') {
      const match = parsed.pathname.match(/\/(\d+)/);
      if (match?.[1]) return `https://player.vimeo.com/video/${match[1]}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
