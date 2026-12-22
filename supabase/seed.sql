-- =============================================================================
-- Vantage News — Production-Safe Initial Seed Data
-- Run manually after migrations for initial editorial structure & demo content.
-- =============================================================================

-- 1. Website Settings
INSERT INTO public.website_settings (key, value, is_public) VALUES
(
  'branding',
  '{
    "siteName": "ভ্যান্টেজ নিউজ",
    "siteNameEn": "Vantage News",
    "tagline": "সত্য, নিরপেক্ষ ও আধুনিক সাংবাদিকতা",
    "desktopLogoUrl": "",
    "mobileLogoUrl": "",
    "darkLogoUrl": "",
    "footerLogoUrl": "",
    "faviconUrl": "",
    "defaultOgImageUrl": ""
  }'::jsonb,
  true
),
(
  'appearance',
  '{
    "primaryColor": "#0F1E36",
    "secondaryColor": "#172C4D",
    "accentColor": "#C81E1E",
    "headerBg": "#FFFFFF",
    "footerBg": "#0F1E36",
    "fontFamily": "Noto Sans Bengali"
  }'::jsonb,
  true
),
(
  'general',
  '{
    "defaultLanguage": "bn",
    "showEnglishDate": true,
    "timezone": "Asia/Dhaka",
    "dateFormat": "DD MMMM YYYY",
    "contactEmail": "editor@vantagenews.com",
    "phone": "+880 2 9876543",
    "address": "বাড়ি ৪২, সড়ক ১২, কারওয়ান বাজার, ঢাকা-১২১৫, বাংলাদেশ",
    "aboutText": "ভ্যান্টেজ নিউজ বাংলাদেশের একটি আধুনিক, নির্ভরযোগ্য ও নিরপেক্ষ ডিজিটাল সংবাদমাধ্যম। জাতীয়, আন্তর্জাতিক, অর্থনীতি, প্রযুক্তি ও খেলাধুলার সর্বশেষ খবর সবার আগে।",
    "copyrightText": "© ২০২৬ ভ্যান্টেজ নিউজ। সর্বস্বত্ব সংরক্ষিত।"
  }'::jsonb,
  true
),
(
  'social',
  '{
    "facebook": "https://facebook.com",
    "youtube": "https://youtube.com",
    "instagram": "https://instagram.com",
    "linkedin": "https://linkedin.com",
    "twitter": "https://x.com"
  }'::jsonb,
  true
),
(
  'homepage',
  '{
    "breakingTickerEnabled": true,
    "breakingTickerLabel": "ব্রেকিং নিউজ",
    "showVideoSection": true,
    "videoSectionTitle": "ভিডিও সংবাদ",
    "showEditorsChoice": true,
    "editorsChoiceTitle": "সম্পাদকের পছন্দ",
    "editorsChoiceCount": 4,
    "articlesPerCategorySection": 4,
    "showSidebarMostRead": true,
    "showSidebarTrending": true,
    "showSidebarPopular": true,
    "showNewsletter": true
  }'::jsonb,
  true
),
(
  'seo',
  '{
    "defaultTitle": "ভ্যান্টেজ নিউজ | সত্য, নিরপেক্ষ ও আধুনিক সাংবাদিকতা",
    "defaultDescription": "বাংলাদেশ ও বিশ্বের সর্বশেষ সংবাদ, রাজনীতি, অর্থনীতি, প্রযুক্তি, খেলাধুলা ও বিনোদনের নির্ভরযোগ্য বাংলা নিউজ পোর্টাল।",
    "defaultKeywords": ["বাংলা নিউজ", "বাংলাদেশ সংবাদ", "ভ্যান্টেজ নিউজ", "Vantage News"],
    "googleVerification": "",
    "robotsIndex": true
  }'::jsonb,
  true
)
ON CONFLICT (key) DO NOTHING;

-- 2. Categories
INSERT INTO public.categories (name, slug, description, color, display_order, is_active, show_on_homepage, homepage_order) VALUES
  ('বাংলাদেশ', 'bangladesh', 'জাতীয় ও আঞ্চলিক সর্বশেষ সংবাদ', '#C81E1E', 1, true, true, 1),
  ('আন্তর্জাতিক', 'international', 'বিশ্ব সংবাদ ও ভূরাজনীতি', '#1D4ED8', 2, true, true, 2),
  ('রাজনীতি', 'politics', 'দেশের রাজনৈতিক অঙ্গনের খবর', '#B91C1C', 3, true, false, 3),
  ('অর্থনীতি ও ব্যবসা', 'economy', 'অর্থনীতি, ব্যাংকিং, পুঁজিবাজার ও বাণিজ্য', '#047857', 4, true, true, 3),
  ('প্রযুক্তি', 'technology', 'তথ্যপ্রযুক্তি, এআই ও উদ্ভাবন', '#4338CA', 5, true, true, 4),
  ('খেলাধুলা', 'sports', 'ক্রিকেট, ফুটবল ও আন্তর্জাতিক ক্রীড়াঙ্গন', '#D97706', 6, true, true, 5),
  ('বিনোদন', 'entertainment', 'চলচ্চিত্র, নাটক, সংগীত ও সংস্কৃতি', '#9333EA', 7, true, true, 6),
  ('শিক্ষা', 'education', 'শিক্ষাঙ্গন, পরীক্ষা ও উচ্চশিক্ষা', '#0E7490', 8, true, false, 7),
  ('মতামত', 'opinion', 'সম্পাদকীয়, কলাম ও বিশ্লেষণ', '#475569', 9, true, false, 8)
ON CONFLICT (slug) DO NOTHING;

-- 3. Authors
INSERT INTO public.authors (name, slug, designation, bio, email, is_active) VALUES
  ('তানভীর আহমেদ', 'tanvir-ahmed', 'প্রধান প্রতিবেদক', 'জাতীয় নীতি, অর্থনীতি ও সুশাসন বিষয়ে ১২ বছরের বেশি সময় ধরে সাংবাদিকতা করছেন।', 'tanvir@vantagenews.com', true),
  ('ফারহানা ইসলাম', 'farhana-islam', 'আন্তর্জাতিক ডেস্ক প্রধান', 'ভূরাজনীতি, দক্ষিণ এশিয়া ও আন্তর্জাতিক বাণিজ্য বিষয়ে নিয়মিত বিশ্লেষণ লেখেন।', 'farhana@vantagenews.com', true),
  ('রাশেদুল করিম', 'rashedul-karim', 'প্রযুক্তি ও অর্থনীতি সম্পাদক', 'প্রযুক্তি উদ্ভাবন, স্টার্টআপ ও ডিজিটাল অর্থনীতি নিয়ে কাজ করছেন।', 'rashed@vantagenews.com', true),
  ('সাবরিনা নওশীন', 'sabrina-nowshin', 'ক্রীড়া ও বিনোদন প্রতিবেদক', 'ক্রিকেট, ফুটবল ও দেশের সাংস্কৃতিক অঙ্গনের নিয়মিত প্রতিবেদক।', 'sabrina@vantagenews.com', true)
ON CONFLICT (slug) DO NOTHING;

-- 4. Static Pages
INSERT INTO public.pages (title, slug, excerpt, content, is_published) VALUES
  ('আমাদের সম্পর্কে', 'about', 'ভ্যান্টেজ নিউজ সম্পর্কে জানুন', '<h2>ভ্যান্টেজ নিউজ</h2><p>ভ্যান্টেজ নিউজ বাংলাদেশের একটি আধুনিক ও নিরপেক্ষ ডিজিটাল সংবাদমাধ্যম। আমাদের লক্ষ্য পাঠকের কাছে দ্রুত, নির্ভুল ও তথ্যভিত্তিক সংবাদ পৌঁছে দেওয়া।</p>', true),
  ('গোপনীয়তা নীতি', 'privacy-policy', 'পাঠকের তথ্য সুরক্ষা ও গোপনীয়তা নীতিমালা', '<h2>গোপনীয়তা নীতিমালা</h2><p>আমরা পাঠকের ব্যক্তিগত তথ্যের নিরাপত্তা ও গোপনীয়তা রক্ষায় প্রতিশ্রুতিবদ্ধ। নিউজলেটার বা যোগাযোগ ফর্মের মাধ্যমে প্রাপ্ত তথ্য কখনোই তৃতীয় পক্ষের কাছে বিক্রি করা হয় না।</p>', true),
  ('ব্যবহারের শর্তাবলী', 'terms', 'ভ্যান্টেজ নিউজ ব্যবহারের শর্তাবলী', '<h2>ব্যবহারের শর্তাবলী</h2><p>ভ্যান্টেজ নিউজে প্রকাশিত সকল সংবাদ, ছবি ও ভিডিও কপিরাইট আইন দ্বারা সংরক্ষিত।</p>', true),
  ('সম্পাদকীয় নীতিমালা', 'editorial-policy', 'আমাদের সাংবাদিকতা ও সম্পাদকীয় মানদণ্ড', '<h2>সম্পাদকীয় নীতিমালা</h2><p>তথ্যের সত্যতা যাচাই, ভারসাম্যপূর্ণ উপস্থাপনা ও জনস্বার্থ আমাদের সাংবাদিকতার মূল ভিত্তি।</p>', true),
  ('বিজ্ঞাপন দিন', 'advertise', 'ভ্যান্টেজ নিউজে বিজ্ঞাপন প্রকাশের তথ্য', '<h2>বিজ্ঞাপন দিন</h2><p>ডিজিটাল ব্যানার, স্পনসরড কনটেন্ট ও ভিডিও বিজ্ঞাপনের জন্য আমাদের বাণিজ্যিক বিভাগের সাথে যোগাযোগ করুন।</p>', true)
ON CONFLICT (slug) DO NOTHING;

-- 5. Default Header Navigation Menu
INSERT INTO public.navigation_menus (name, slug, location, is_active)
VALUES ('প্রধান মেনু', 'main-header', 'header', true)
ON CONFLICT (slug) DO NOTHING;

-- Populate header navigation items from categories
INSERT INTO public.navigation_items (menu_id, label, item_type, custom_url, display_order, is_active)
SELECT id, 'প্রচ্ছদ', 'custom', '/', 0, true
FROM public.navigation_menus WHERE slug = 'main-header'
AND NOT EXISTS (
  SELECT 1 FROM public.navigation_items ni
  WHERE ni.menu_id = navigation_menus.id AND ni.custom_url = '/'
);

INSERT INTO public.navigation_items (menu_id, label, item_type, category_id, display_order, is_active)
SELECT m.id, c.name, 'category', c.id, c.display_order, true
FROM public.navigation_menus m
CROSS JOIN public.categories c
WHERE m.slug = 'main-header'
AND NOT EXISTS (
  SELECT 1 FROM public.navigation_items ni
  WHERE ni.menu_id = m.id AND ni.category_id = c.id
);


-- 6. Sample Published Bengali Articles (Demo Seed)
INSERT INTO public.posts (
  title, slug, excerpt, content,
  featured_image_url, featured_image_caption, featured_image_alt,
  primary_category_id, author_id,
  status, is_featured, is_breaking, breaking_priority,
  is_editors_choice, editors_choice_order, homepage_slot,
  reading_time_minutes, view_count, published_at
)
SELECT
  v.title,
  v.slug,
  v.excerpt,
  '<p>' || v.excerpt || '</p><p>রাজধানীসহ দেশের বিভিন্ন অঞ্চলে এ বিষয়ে ব্যাপক আলোচনা শুরু হয়েছে। সংশ্লিষ্ট বিশেষজ্ঞরা মনে করছেন, সময়োপযোগী পরিকল্পনা ও কার্যকর বাস্তবায়নের মাধ্যমে দীর্ঘমেয়াদী ইতিবাচক পরিবর্তন আনা সম্ভব।</p><blockquote>“জনস্বার্থ ও স্বচ্ছতা নিশ্চিত করাই আধুনিক নীতিনির্ধারণের মূল চাবিকাঠি।” — বিশ্লেষক</blockquote><p>আগামী কয়েক সপ্তাহের মধ্যে এ সংক্রান্ত বিস্তারিত রোডম্যাপ প্রকাশ করা হবে বলে দায়িত্বশীল সূত্র নিশ্চিত করেছে।</p>',
  v.image_url,
  v.title || ' — ফাইল ছবি',
  v.title,
  (SELECT id FROM public.categories WHERE slug = v.cat_slug LIMIT 1),
  (SELECT id FROM public.authors WHERE slug = v.author_slug LIMIT 1),
  'published'::public.post_status,
  v.is_featured,
  v.is_breaking,
  v.breaking_priority,
  v.is_editors_choice,
  v.editors_choice_order,
  v.homepage_slot::public.homepage_slot,
  v.reading_time,
  v.view_count,
  timezone('utc', now()) - (v.hours_ago || ' hours')::interval
FROM (
  VALUES
    (
      'জাতীয় ডিজিটাল অবকাঠামো উন্নয়নে নতুন পাঁচ বছর মেয়াদী মহাপরিকল্পনা ঘোষণা',
      'national-digital-infrastructure-masterplan-2026',
      'সারা দেশে উচ্চগতির ফাইবার নেটওয়ার্ক, ক্লাউড ডেটা সেন্টার ও স্মার্ট পাবলিক সার্ভিস সম্প্রসারণে বড় বিনিয়োগের ঘোষণা দেওয়া হয়েছে।',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80',
      'bangladesh', 'tanvir-ahmed', true, true, 10, false, 0, 'hero_main', 4, 1840, 1
    ),
    (
      'রপ্তানি আয়ে নতুন রেকর্ড: তৈরি পোশাকের পাশাপাশি আইটি ও কৃষি প্রক্রিয়াজাত খাতে উল্লম্ফন',
      'export-earnings-new-record-it-agro',
      'চলতি অর্থবছরের প্রথমার্ধে বহুমুখী রপ্তানি খাতে ১৪ শতাংশ প্রবৃদ্ধি অর্জিত হয়েছে বলে কেন্দ্রীয় ব্যাংকের প্রতিবেদনে উঠে এসেছে।',
      'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=900&q=80',
      'economy', 'tanvir-ahmed', true, true, 9, false, 0, 'hero_secondary', 3, 1520, 2
    ),
    (
      'দক্ষিণ এশিয়ায় আঞ্চলিক জ্বালানি করিডোর গড়তে ত্রিপক্ষীয় সমঝোতা স্মারক সই',
      'south-asia-regional-energy-corridor-mou',
      'নবায়নযোগ্য জলবিদ্যুৎ ও সৌরশক্তি বিনিময়ের লক্ষ্যে নতুন আঞ্চলিক গ্রিড স্থাপনের সিদ্ধান্ত নেওয়া হয়েছে।',
      'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=900&q=80',
      'international', 'farhana-islam', true, true, 8, false, 0, 'hero_secondary', 4, 1390, 3
    ),
    (
      'বাংলা ভাষাভিত্তিক নতুন কৃত্রিম বুদ্ধিমত্তা গবেষণা কেন্দ্র চালু হচ্ছে ঢাকায়',
      'bengali-ai-research-center-dhaka',
      'স্থানীয় বিশ্ববিদ্যালয় ও প্রযুক্তি উদ্যোক্তাদের যৌথ উদ্যোগে বাংলা ন্যাচারাল ল্যাঙ্গুয়েজ প্রসেসিং ও এআই ল্যাব প্রতিষ্ঠা করা হচ্ছে।',
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
      'technology', 'rashedul-karim', true, true, 7, false, 0, 'hero_secondary', 3, 1280, 4
    ),
    (
      'মিরপুরে রোমাঞ্চকর জয়ে সিরিজ নিশ্চিত করল বাংলাদেশ ক্রিকেট দল',
      'bangladesh-cricket-clinch-series-mirpur',
      'শেষ ওভারের নাটকীয়তায় ৩ উইকেটের জয় তুলে নিয়ে এক ম্যাচ হাতে রেখেই সিরিজ জয় নিশ্চিত করেছে টাইগাররা।',
      'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=900&q=80',
      'sports', 'sabrina-nowshin', true, false, 0, true, 1, 'hero_secondary', 3, 2110, 5
    ),
    (
      'চট্টগ্রাম বন্দরে আধুনিক অটোমেটেড টার্মিনাল চালু: পণ্য খালাসের সময় কমবে অর্ধেক',
      'chattogram-port-automated-terminal',
      'নতুন কনটেইনার হ্যান্ডলিং প্রযুক্তির ফলে আমদানি-রপ্তানি বাণিজ্যে গতিশীলতা ও ব্যয় সাশ্রয় নিশ্চিত হবে।',
      'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=900&q=80',
      'bangladesh', 'tanvir-ahmed', false, false, 0, true, 2, 'none', 4, 980, 6
    ),
    (
      'ইউরোপীয় বাজারে সবুজ অর্থায়ন ও টেকসই শিল্পায়নের নতুন মানদণ্ড',
      'europe-green-financing-sustainability-standards',
      'কার্বন নিরপেক্ষ উৎপাদন প্রক্রিয়ায় রূপান্তরের জন্য উন্নয়নশীল দেশগুলোর সামনে নতুন সুযোগ ও চ্যালেঞ্জ তৈরি হয়েছে।',
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
      'international', 'farhana-islam', false, false, 0, true, 3, 'none', 5, 870, 7
    ),
    (
      'আন্তর্জাতিক চলচ্চিত্র উৎসবে প্রশংসিত বাংলাদেশের স্বাধীন নির্মাতাদের নতুন সিনেমা',
      'bangladeshi-indie-cinema-international-festival',
      'মৌলিক গল্প ও নান্দনিক চিত্রগ্রহণের জন্য দর্শক ও সমালোচকদের বিশেষ প্রশংসা কুড়িয়েছে নতুন প্রজন্মের চলচ্চিত্র।',
      'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80',
      'entertainment', 'sabrina-nowshin', false, false, 0, true, 4, 'none', 3, 940, 8
    ),
    (
      'পুঁজিবাজারে প্রাতিষ্ঠানিক বিনিয়োগ বাড়াতে নতুন নীতিমালা প্রণয়নের উদ্যোগ',
      'capital-market-institutional-investment-policy',
      'দীর্ঘমেয়াদী স্থিতিশীলতা ও বিনিয়োগকারীদের আস্থা ফেরাতে বন্ড মার্কেট ও মিউচুয়াল ফান্ড সংস্কারে জোর দেওয়া হচ্ছে।',
      'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=80',
      'economy', 'tanvir-ahmed', false, false, 0, false, 0, 'none', 4, 760, 10
    ),
    (
      'স্মার্ট কৃষি প্রযুক্তিতে বদলে যাচ্ছে উত্তরাঞ্চলের ফসল উৎপাদন ও বাজারজাতকরণ',
      'smart-agriculture-northern-bangladesh',
      'সেন্সরভিত্তিক সেচ ও ডিজিটাল মার্কেটপ্লেসের মাধ্যমে কৃষকরা সরাসরি ন্যায্য মূল্য পাচ্ছেন।',
      'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=900&q=80',
      'technology', 'rashedul-karim', false, false, 0, false, 0, 'none', 3, 810, 12
    ),
    (
      'নারী ফুটবল লিগে নতুন প্রতিভার উত্থান: আন্তর্জাতিক প্রস্তুতিতে জোর',
      'womens-football-league-new-talent',
      'বয়সভিত্তিক দল থেকে উঠে আসা তরুণ খেলোয়াড়দের নৈপুণ্যে প্রাণবন্ত হয়ে উঠেছে ঘরোয়া ফুটবল।',
      'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80',
      'sports', 'sabrina-nowshin', false, false, 0, false, 0, 'none', 3, 690, 14
    ),
    (
      'শীতকালীন সংগীত ও সাহিত্য উৎসবে রাজধানীর সাংস্কৃতিক অঙ্গনে প্রাণচাঞ্চল্য',
      'winter-music-literature-festival-dhaka',
      'দেশি-বিদেশি লেখক, শিল্পী ও পাঠকদের মিলনমেলায় মুখর হয়ে উঠেছে তিন দিনব্যাপী উৎসব।',
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80',
      'entertainment', 'sabrina-nowshin', false, false, 0, false, 0, 'none', 3, 620, 16
    )
) AS v(
  title, slug, excerpt, image_url, cat_slug, author_slug,
  is_featured, is_breaking, breaking_priority,
  is_editors_choice, editors_choice_order, homepage_slot,
  reading_time, view_count, hours_ago
)
ON CONFLICT (slug) DO NOTHING;

-- 7. Sample Published Video News (Demo Seed)
INSERT INTO public.videos (
  title, slug, description, provider, video_url, thumbnail_url,
  duration, category_id, author_id, status, is_featured, view_count, published_at
)
SELECT
  v.title,
  v.slug,
  v.description,
  'youtube'::public.video_provider,
  v.video_url,
  v.thumbnail_url,
  v.duration,
  (SELECT id FROM public.categories WHERE slug = v.cat_slug LIMIT 1),
  (SELECT id FROM public.authors WHERE slug = v.author_slug LIMIT 1),
  'published'::public.post_status,
  v.is_featured,
  v.view_count,
  timezone('utc', now()) - (v.hours_ago || ' hours')::interval
FROM (
  VALUES
    (
      'বিশেষ প্রতিবেদন: ঢাকার মেট্রোরেল সম্প্রসারণ ও নগর পরিবহনের ভবিষ্যৎ',
      'dhaka-metro-rail-expansion-special-report',
      'মেট্রোরেলের নতুন রুট কীভাবে ঢাকার যানজট ও দৈনন্দিন যাতায়াতে পরিবর্তন আনছে তার সরেজমিন প্রতিবেদন।',
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=900&q=80',
      '০৬:৪৫', 'bangladesh', 'tanvir-ahmed', true, 5420, 2
    ),
    (
      'বৈশ্বিক অর্থনীতি ২০২৭: দক্ষিণ এশিয়ার সম্ভাবনা ও চ্যালেঞ্জ',
      'global-economy-2027-south-asia-analysis',
      'আন্তর্জাতিক অর্থনীতিবিদদের সাথে ভ্যান্টেজ নিউজের বিশেষ গোলটেবিল আলোচনা।',
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
      '১২:২০', 'economy', 'farhana-islam', true, 3890, 5
    ),
    (
      'প্রযুক্তি প্রজন্ম: বাংলাদেশের তরুণ এআই উদ্ভাবকদের গল্প',
      'bangladesh-young-ai-innovators-story',
      'বিশ্বমানের সফটওয়্যার ও কৃত্রিম বুদ্ধিমত্তা পণ্য তৈরি করছেন দেশের তরুণ প্রকৌশলীরা।',
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=900&q=80',
      '০৮:১৫', 'technology', 'rashedul-karim', false, 2910, 9
    ),
    (
      'ম্যাচ পরবর্তী বিশ্লেষণ: সিরিজ জয়ে বাংলাদেশের ব্যাটিং কৌশল',
      'post-match-analysis-bangladesh-series-win',
      'মিরপুরের জয়ে মিডল অর্ডারের ভূমিকা ও বোলিং পরিকল্পনা নিয়ে বিশেষ ক্রীড়া বিশ্লেষণ।',
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=900&q=80',
      '০৫:৩০', 'sports', 'sabrina-nowshin', false, 4120, 12
    )
) AS v(
  title, slug, description, video_url, thumbnail_url, duration,
  cat_slug, author_slug, is_featured, view_count, hours_ago
)
ON CONFLICT (slug) DO NOTHING;
