import { z } from 'zod';

const optionalUrl = z
  .string()
  .trim()
  .refine((v) => v === '' || /^https?:\/\/.+/.test(v) || v.startsWith('/'), {
    message: 'Must be a valid URL or relative path',
  })
  .optional()
  .nullable();

const optionalIsoDate = z
  .string()
  .trim()
  .refine((v) => v === '' || !Number.isNaN(Date.parse(v)), {
    message: 'Must be a valid ISO date',
  })
  .optional()
  .nullable();

export const postSchema = z.object({
  title: z.string().trim().min(3, 'শিরোনাম কমপক্ষে ৩ অক্ষরের হতে হবে').max(300),
  slug: z.string().trim().min(2).max(160).optional(),
  excerpt: z.string().trim().max(800).default(''),
  content: z.string().default(''),
  featured_image_url: optionalUrl,
  featured_image_caption: z.string().trim().max(400).optional().nullable(),
  featured_image_alt: z.string().trim().max(300).optional().nullable(),
  additional_images: z
    .array(
      z.object({
        url: z.string().min(1),
        caption: z.string().optional(),
        alt: z.string().optional(),
      })
    )
    .optional()
    .default([]),
  primary_category_id: z.string().uuid('সঠিক ক্যাটাগরি নির্বাচন করুন'),
  category_ids: z.array(z.string().uuid()).optional().default([]),
  tag_names: z.array(z.string().trim().min(1).max(60)).optional().default([]),
  author_id: z.string().uuid().optional().nullable(),
  status: z.enum(['draft', 'scheduled', 'published', 'archived']).default('draft'),
  is_featured: z.boolean().default(false),
  is_breaking: z.boolean().default(false),
  breaking_priority: z.number().int().min(0).max(1000).default(0),
  is_editors_choice: z.boolean().default(false),
  editors_choice_order: z.number().int().min(0).max(1000).default(0),
  homepage_slot: z.enum(['none', 'hero_main', 'hero_secondary', 'editors_choice']).default('none'),
  video_url: optionalUrl,
  video_thumbnail_url: optionalUrl,
  published_at: optionalIsoDate,
  scheduled_at: optionalIsoDate,
  seo_title: z.string().trim().max(160).optional().nullable(),
  seo_description: z.string().trim().max(320).optional().nullable(),
  seo_keywords: z.array(z.string().trim().min(1)).optional().default([]),
  canonical_url: optionalUrl,
  og_image_url: optionalUrl,
});

export type PostInput = z.infer<typeof postSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'ক্যাটাগরির নাম দিন').max(120),
  slug: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(500).default(''),
  image_url: optionalUrl,
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, 'সঠিক হেক্স কালার দিন')
    .default('#C81E1E'),
  parent_id: z.string().uuid().optional().nullable(),
  display_order: z.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
  show_on_homepage: z.boolean().default(true),
  homepage_order: z.number().int().min(0).default(0),
});

export const authorSchema = z.object({
  name: z.string().trim().min(2, 'লেখকের নাম দিন').max(140),
  slug: z.string().trim().min(2).max(140).optional(),
  designation: z.string().trim().max(140).default('স্টাফ রিপোর্টার'),
  bio: z.string().trim().max(2000).default(''),
  avatar_url: optionalUrl,
  email: z.string().trim().email().or(z.literal('')).optional().nullable(),
  social_links: z.record(z.string()).optional().default({}),
  is_active: z.boolean().default(true),
});

export const videoSchema = z.object({
  title: z.string().trim().min(3, 'ভিডিওর শিরোনাম দিন').max(300),
  slug: z.string().trim().min(2).max(160).optional(),
  description: z.string().trim().max(4000).default(''),
  provider: z.enum(['youtube', 'vimeo', 'upload']).default('youtube'),
  video_url: z.string().trim().min(5, 'ভিডিও URL দিন'),
  thumbnail_url: optionalUrl,
  duration: z.string().trim().max(20).optional().nullable(),
  category_id: z.string().uuid().optional().nullable(),
  author_id: z.string().uuid().optional().nullable(),
  status: z.enum(['draft', 'scheduled', 'published', 'archived']).default('draft'),
  is_featured: z.boolean().default(false),
  published_at: optionalIsoDate,
});

export const advertisementSchema = z.object({
  name: z.string().trim().min(2, 'বিজ্ঞাপনের নাম দিন').max(150),
  ad_type: z.enum(['image', 'html']).default('image'),
  position: z.enum([
    'header_below_ticker',
    'homepage_below_hero',
    'sidebar_top',
    'sidebar_middle',
    'article_top',
    'article_inline',
    'footer_top',
  ]),
  desktop_image_url: optionalUrl,
  mobile_image_url: optionalUrl,
  html_content: z.string().max(10000).optional().nullable(),
  destination_url: optionalUrl,
  starts_at: optionalIsoDate,
  ends_at: optionalIsoDate,
  is_active: z.boolean().default(true),
  display_order: z.number().int().min(0).default(0),
});

export const pageSchema = z.object({
  title: z.string().trim().min(2, 'পেজের শিরোনাম দিন').max(200),
  slug: z.string().trim().min(2).max(120).optional(),
  excerpt: z.string().trim().max(500).default(''),
  content: z.string().default(''),
  seo_title: z.string().trim().max(160).optional().nullable(),
  seo_description: z.string().trim().max(320).optional().nullable(),
  is_published: z.boolean().default(true),
});

export const navigationItemSchema = z.object({
  id: z.string().uuid().optional(),
  menu_id: z.string().uuid(),
  parent_id: z.string().uuid().optional().nullable(),
  label: z.string().trim().min(1, 'মেনু লেবেল দিন').max(100),
  item_type: z.enum(['category', 'page', 'custom']).default('category'),
  category_id: z.string().uuid().optional().nullable(),
  page_id: z.string().uuid().optional().nullable(),
  custom_url: optionalUrl,
  open_in_new_tab: z.boolean().default(false),
  display_order: z.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const newsletterSubscribeSchema = z.object({
  email: z.string().trim().toLowerCase().email('সঠিক ইমেইল ঠিকানা দিন'),
  name: z.string().trim().max(120).optional(),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'আপনার নাম দিন').max(120),
  email: z.string().trim().email('সঠিক ইমেইল ঠিকানা দিন'),
  subject: z.string().trim().min(2, 'বিষয় লিখুন').max(200),
  message: z.string().trim().min(10, 'বিস্তারিত বার্তা লিখুন').max(4000),
});

export const userRoleUpdateSchema = z.object({
  role: z.enum(['super_admin', 'admin', 'editor', 'author']),
  is_active: z.boolean().optional(),
  full_name: z.string().trim().min(1).max(120).optional(),
});
