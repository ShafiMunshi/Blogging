import { describe, expect, it } from 'vitest';
import {
  calculateReadingTime,
  formatBengaliDate,
  generateSlug,
  getVideoEmbedUrl,
  sanitizeHtml,
  toBengaliDigits,
} from '@/lib/utils/bangla';
import {
  categorySchema,
  newsletterSubscribeSchema,
  postSchema,
} from '@/lib/validation/schemas';

describe('Bengali & editorial utilities', () => {
  it('converts ASCII digits to Bengali digits', () => {
    expect(toBengaliDigits(2026)).toBe('২০২৬');
    expect(toBengaliDigits('12:45')).toBe('১২:৪৫');
  });

  it('formats UTC dates accurately in Asia/Dhaka Bengali format', () => {
    const formatted = formatBengaliDate('2026-12-18T10:00:00.000Z', 'Asia/Dhaka');
    expect(formatted).toBe('১৮ ডিসেম্বর ২০২৬');
  });

  it('generates clean URL slugs for English and Bengali headlines', () => {
    expect(generateSlug('National Digital Infrastructure 2026!')).toBe(
      'national-digital-infrastructure-2026'
    );
    expect(generateSlug('বাংলাদেশ অর্থনীতি ২০২৬')).toBe('বাংলাদেশ-অর্থনীতি-২০২৬');
  });

  it('estimates reading time with minimum 1 minute', () => {
    expect(calculateReadingTime('<p>সংক্ষিপ্ত সংবাদ</p>')).toBe(1);
    const longBody = Array(400).fill('সংবাদ').join(' ');
    expect(calculateReadingTime(`<p>${longBody}</p>`)).toBe(3);
  });

  it('sanitizes dangerous scripts and event handlers from HTML ads', () => {
    const dirty = '<div onclick="alert(1)"><script>evil()</script><a href="javascript:alert(2)">Ad</a></div>';
    const clean = sanitizeHtml(dirty);
    expect(clean).not.toContain('<script');
    expect(clean).not.toContain('onclick');
    expect(clean).not.toContain('javascript:');
  });

  it('extracts YouTube and Vimeo embed URLs safely', () => {
    expect(getVideoEmbedUrl('https://www.youtube.com/watch?v=abc123XYZ', 'youtube')).toBe(
      'https://www.youtube-nocookie.com/embed/abc123XYZ'
    );
    expect(getVideoEmbedUrl('https://vimeo.com/123456789', 'vimeo')).toBe(
      'https://player.vimeo.com/video/123456789'
    );
  });
});

describe('Zod validation schemas', () => {
  it('validates a complete Bengali article payload', () => {
    const result = postSchema.safeParse({
      title: 'জাতীয় অর্থনীতিতে নতুন মাইলফলক',
      primary_category_id: '11111111-1111-4111-8111-111111111111',
      excerpt: 'সংক্ষিপ্ত বিবরণ',
      content: '<p>বিস্তারিত সংবাদ</p>',
      status: 'published',
      published_at: '2026-12-18T06:00:00.000Z',
    });
    expect(result.success).toBe(true);
  });

  it('rejects article with missing category UUID or short title', () => {
    const result = postSchema.safeParse({
      title: 'ক',
      primary_category_id: 'not-a-uuid',
    });
    expect(result.success).toBe(false);
  });

  it('validates category hex color and newsletter email', () => {
    expect(categorySchema.safeParse({ name: 'প্রযুক্তি', color: '#C81E1E' }).success).toBe(true);
    expect(categorySchema.safeParse({ name: 'প্রযুক্তি', color: 'red' }).success).toBe(false);
    expect(newsletterSubscribeSchema.safeParse({ email: 'reader@vantagenews.com' }).success).toBe(true);
    expect(newsletterSubscribeSchema.safeParse({ email: 'invalid-email' }).success).toBe(false);
  });
});
