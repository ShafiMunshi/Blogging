import { createClient } from '@supabase/supabase-js';

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!rawUrl || !serviceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.');
  process.exit(1);
}

const baseUrl = new URL(rawUrl).origin;
const supabase = createClient(baseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const POSTS = [
  {
    title: 'জাতীয় ডিজিটাল অবকাঠামো উন্নয়নে নতুন পাঁচ বছর মেয়াদী মহাপরিকল্পনা ঘোষণা',
    slug: 'national-digital-infrastructure-masterplan-2026',
    excerpt: 'সারা দেশে উচ্চগতির ফাইবার নেটওয়ার্ক, ক্লাউড ডেটা সেন্টার ও স্মার্ট পাবলিক সার্ভিস সম্প্রসারণে বড় বিনিয়োগের ঘোষণা দেওয়া হয়েছে।',
    image_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80',
    cat_slug: 'bangladesh',
    author_slug: 'tanvir-ahmed',
    is_featured: true,
    is_breaking: true,
    breaking_priority: 10,
    is_editors_choice: false,
    editors_choice_order: 0,
    homepage_slot: 'hero_main',
    reading_time_minutes: 4,
    view_count: 1840,
    hours_ago: 1,
  },
  {
    title: 'রপ্তানি আয়ে নতুন রেকর্ড: তৈরি পোশাকের পাশাপাশি আইটি ও কৃষি প্রক্রিয়াজাত খাতে উল্লম্ফন',
    slug: 'export-earnings-new-record-it-agro',
    excerpt: 'চলতি অর্থবছরের প্রথমার্ধে বহুমুখী রপ্তানি খাতে ১৪ শতাংশ প্রবৃদ্ধি অর্জিত হয়েছে বলে কেন্দ্রীয় ব্যাংকের প্রতিবেদনে উঠে এসেছে।',
    image_url: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=900&q=80',
    cat_slug: 'economy',
    author_slug: 'tanvir-ahmed',
    is_featured: true,
    is_breaking: true,
    breaking_priority: 9,
    is_editors_choice: false,
    editors_choice_order: 0,
    homepage_slot: 'hero_secondary',
    reading_time_minutes: 3,
    view_count: 1520,
    hours_ago: 2,
  },
  {
    title: 'দক্ষিণ এশিয়ায় আঞ্চলিক জ্বালানি করিডোর গড়তে ত্রিপক্ষীয় সমঝোতা স্মারক সই',
    slug: 'south-asia-regional-energy-corridor-mou',
    excerpt: 'নবায়নযোগ্য জলবিদ্যুৎ ও সৌরশক্তি বিনিময়ের লক্ষ্যে নতুন আঞ্চলিক গ্রিড স্থাপনের সিদ্ধান্ত নেওয়া হয়েছে।',
    image_url: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=900&q=80',
    cat_slug: 'international',
    author_slug: 'farhana-islam',
    is_featured: true,
    is_breaking: true,
    breaking_priority: 8,
    is_editors_choice: false,
    editors_choice_order: 0,
    homepage_slot: 'hero_secondary',
    reading_time_minutes: 4,
    view_count: 1390,
    hours_ago: 3,
  },
  {
    title: 'বাংলা ভাষাভিত্তিক নতুন কৃত্রিম বুদ্ধিমত্তা গবেষণা কেন্দ্র চালু হচ্ছে ঢাকায়',
    slug: 'bengali-ai-research-center-dhaka',
    excerpt: 'স্থানীয় বিশ্ববিদ্যালয় ও প্রযুক্তি উদ্যোক্তাদের যৌথ উদ্যোগে বাংলা ন্যাচারাল ল্যাঙ্গুয়েজ প্রসেসিং ও এআই ল্যাব প্রতিষ্ঠা করা হচ্ছে।',
    image_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
    cat_slug: 'technology',
    author_slug: 'rashedul-karim',
    is_featured: true,
    is_breaking: true,
    breaking_priority: 7,
    is_editors_choice: false,
    editors_choice_order: 0,
    homepage_slot: 'hero_secondary',
    reading_time_minutes: 3,
    view_count: 1280,
    hours_ago: 4,
  },
  {
    title: 'মিরপুরে রোমাঞ্চকর জয়ে সিরিজ নিশ্চিত করল বাংলাদেশ ক্রিকেট দল',
    slug: 'bangladesh-cricket-clinch-series-mirpur',
    excerpt: 'শেষ ওভারের নাটকীয়তায় ৩ উইকেটের জয় তুলে নিয়ে এক ম্যাচ হাতে রেখেই সিরিজ জয় নিশ্চিত করেছে টাইগাররা।',
    image_url: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=900&q=80',
    cat_slug: 'sports',
    author_slug: 'sabrina-nowshin',
    is_featured: true,
    is_breaking: false,
    breaking_priority: 0,
    is_editors_choice: true,
    editors_choice_order: 1,
    homepage_slot: 'hero_secondary',
    reading_time_minutes: 3,
    view_count: 2110,
    hours_ago: 5,
  },
  {
    title: 'চট্টগ্রাম বন্দরে আধুনিক অটোমেটেড টার্মিনাল চালু: পণ্য খালাসের সময় কমবে অর্ধেক',
    slug: 'chattogram-port-automated-terminal',
    excerpt: 'নতুন কনটেইনার হ্যান্ডলিং প্রযুক্তির ফলে আমদানি-রপ্তানি বাণিজ্যে গতিশীলতা ও ব্যয় সাশ্রয় নিশ্চিত হবে।',
    image_url: 'https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=900&q=80',
    cat_slug: 'bangladesh',
    author_slug: 'tanvir-ahmed',
    is_featured: false,
    is_breaking: false,
    breaking_priority: 0,
    is_editors_choice: true,
    editors_choice_order: 2,
    homepage_slot: 'none',
    reading_time_minutes: 4,
    view_count: 980,
    hours_ago: 6,
  },
  {
    title: 'ইউরোপীয় বাজারে সবুজ অর্থায়ন ও টেকসই শিল্পায়নের নতুন মানদণ্ড',
    slug: 'europe-green-financing-sustainability-standards',
    excerpt: 'কার্বন নিরপেক্ষ উৎপাদন প্রক্রিয়ায় রূপান্তরের জন্য উন্নয়নশীল দেশগুলোর সামনে নতুন সুযোগ ও চ্যালেঞ্জ তৈরি হয়েছে।',
    image_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80',
    cat_slug: 'international',
    author_slug: 'farhana-islam',
    is_featured: false,
    is_breaking: false,
    breaking_priority: 0,
    is_editors_choice: true,
    editors_choice_order: 3,
    homepage_slot: 'none',
    reading_time_minutes: 5,
    view_count: 870,
    hours_ago: 7,
  },
  {
    title: 'আন্তর্জাতিক চলচ্চিত্র উৎসবে প্রশংসিত বাংলাদেশের স্বাধীন নির্মাতাদের নতুন সিনেমা',
    slug: 'bangladeshi-indie-cinema-international-festival',
    excerpt: 'মৌলিক গল্প ও নান্দনিক চিত্রগ্রহণের জন্য দর্শক ও সমালোচকদের বিশেষ প্রশংসা কুড়িয়েছে নতুন প্রজন্মের চলচ্চিত্র।',
    image_url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80',
    cat_slug: 'entertainment',
    author_slug: 'sabrina-nowshin',
    is_featured: false,
    is_breaking: false,
    breaking_priority: 0,
    is_editors_choice: true,
    editors_choice_order: 4,
    homepage_slot: 'none',
    reading_time_minutes: 3,
    view_count: 940,
    hours_ago: 8,
  },
  {
    title: 'পুঁজিবাজারে প্রাতিষ্ঠানিক বিনিয়োগ বাড়াতে নতুন নীতিমালা প্রণয়নের উদ্যোগ',
    slug: 'capital-market-institutional-investment-policy',
    excerpt: 'দীর্ঘমেয়াদী স্থিতিশীলতা ও বিনিয়োগকারীদের আস্থা ফেরাতে বন্ড মার্কেট ও মিউচুয়াল ফান্ড সংস্কারে জোর দেওয়া হচ্ছে।',
    image_url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=80',
    cat_slug: 'economy',
    author_slug: 'tanvir-ahmed',
    is_featured: false,
    is_breaking: false,
    breaking_priority: 0,
    is_editors_choice: false,
    editors_choice_order: 0,
    homepage_slot: 'none',
    reading_time_minutes: 4,
    view_count: 760,
    hours_ago: 10,
  },
  {
    title: 'স্মার্ট কৃষি প্রযুক্তিতে বদলে যাচ্ছে উত্তরাঞ্চলের ফসল উৎপাদন ও বাজারজাতকরণ',
    slug: 'smart-agriculture-northern-bangladesh',
    excerpt: 'সেন্সরভিত্তিক সেচ ও ডিজিটাল মার্কেটপ্লেসের মাধ্যমে কৃষকরা সরাসরি ন্যায্য মূল্য পাচ্ছেন।',
    image_url: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=900&q=80',
    cat_slug: 'technology',
    author_slug: 'rashedul-karim',
    is_featured: false,
    is_breaking: false,
    breaking_priority: 0,
    is_editors_choice: false,
    editors_choice_order: 0,
    homepage_slot: 'none',
    reading_time_minutes: 3,
    view_count: 810,
    hours_ago: 12,
  },
  {
    title: 'নারী ফুটবল লিগে নতুন প্রতিভার উত্থান: আন্তর্জাতিক প্রস্তুতিতে জোর',
    slug: 'womens-football-league-new-talent',
    excerpt: 'বয়সভিত্তিক দল থেকে উঠে আসা তরুণ খেলোয়াড়দের নৈপুণ্যে প্রাণবন্ত হয়ে উঠেছে ঘরোয়া ফুটবল।',
    image_url: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80',
    cat_slug: 'sports',
    author_slug: 'sabrina-nowshin',
    is_featured: false,
    is_breaking: false,
    breaking_priority: 0,
    is_editors_choice: false,
    editors_choice_order: 0,
    homepage_slot: 'none',
    reading_time_minutes: 3,
    view_count: 690,
    hours_ago: 14,
  },
  {
    title: 'শীতকালীন সংগীত ও সাহিত্য উৎসবে রাজধানীর সাংস্কৃতিক অঙ্গনে প্রাণচাঞ্চল্য',
    slug: 'winter-music-literature-festival-dhaka',
    excerpt: 'দেশি-বিদেশি লেখক, শিল্পী ও পাঠকদের মিলনমেলায় মুখর হয়ে উঠেছে তিন দিনব্যাপী উৎসব।',
    image_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80',
    cat_slug: 'entertainment',
    author_slug: 'sabrina-nowshin',
    is_featured: false,
    is_breaking: false,
    breaking_priority: 0,
    is_editors_choice: false,
    editors_choice_order: 0,
    homepage_slot: 'none',
    reading_time_minutes: 3,
    view_count: 620,
    hours_ago: 16,
  },
];

const VIDEOS = [
  {
    title: 'বিশেষ প্রতিবেদন: ঢাকার মেট্রোরেল সম্প্রসারণ ও নগর পরিবহনের ভবিষ্যৎ',
    slug: 'dhaka-metro-rail-expansion-special-report',
    description: 'মেট্রোরেলের নতুন রুট কীভাবে ঢাকার যানজট ও দৈনন্দিন যাতায়াতে পরিবর্তন আনছে তার সরেজমিন প্রতিবেদন।',
    provider: 'youtube',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail_url: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=900&q=80',
    duration: '০৬:৪৫',
    cat_slug: 'bangladesh',
    author_slug: 'tanvir-ahmed',
    is_featured: true,
    view_count: 5420,
    hours_ago: 2,
  },
  {
    title: 'বৈশ্বিক অর্থনীতি ২০২৭: দক্ষিণ এশিয়ার সম্ভাবনা ও চ্যালেঞ্জ',
    slug: 'global-economy-2027-south-asia-analysis',
    description: 'আন্তর্জাতিক অর্থনীতিবিদদের সাথে ভ্যান্টেজ নিউজের বিশেষ গোলটেবিল আলোচনা।',
    provider: 'youtube',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80',
    duration: '১২:২০',
    cat_slug: 'economy',
    author_slug: 'farhana-islam',
    is_featured: true,
    view_count: 3890,
    hours_ago: 5,
  },
  {
    title: 'প্রযুক্তি প্রজন্ম: বাংলাদেশের তরুণ এআই উদ্ভাবকদের গল্প',
    slug: 'bangladesh-young-ai-innovators-story',
    description: 'বিশ্বমানের সফটওয়্যার ও কৃত্রিম বুদ্ধিমত্তা পণ্য তৈরি করছেন দেশের তরুণ প্রকৌশলীরা।',
    provider: 'youtube',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail_url: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=900&q=80',
    duration: '০৮:১৫',
    cat_slug: 'technology',
    author_slug: 'rashedul-karim',
    is_featured: false,
    view_count: 2910,
    hours_ago: 9,
  },
  {
    title: 'ম্যাচ পরবর্তী বিশ্লেষণ: সিরিজ জয়ে বাংলাদেশের ব্যাটিং কৌশল',
    slug: 'post-match-analysis-bangladesh-series-win',
    description: 'মিরপুরের জয়ে মিডল অর্ডারের ভূমিকা ও বোলিং পরিকল্পনা নিয়ে বিশেষ ক্রীড়া বিশ্লেষণ।',
    provider: 'youtube',
    video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    thumbnail_url: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=900&q=80',
    duration: '০৫:৩০',
    cat_slug: 'sports',
    author_slug: 'sabrina-nowshin',
    is_featured: false,
    view_count: 4120,
    hours_ago: 12,
  },
];

async function run() {
  const { data: categories, error: catErr } = await supabase.from('categories').select('id, slug');
  const { data: authors, error: authErr } = await supabase.from('authors').select('id, slug');

  if (catErr || authErr) {
    console.error('Failed to load categories/authors:', catErr || authErr);
    process.exit(1);
  }

  const catMap = new Map((categories ?? []).map((c) => [c.slug, c.id]));
  const authMap = new Map((authors ?? []).map((a) => [a.slug, a.id]));

  const postRows = POSTS.map((p) => ({
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    content: `<p>${p.excerpt}</p><p>রাজধানীসহ দেশের বিভিন্ন অঞ্চলে এ বিষয়ে ব্যাপক আলোচনা শুরু হয়েছে। সংশ্লিষ্ট বিশেষজ্ঞরা মনে করছেন, সময়োপযোগী পরিকল্পনা ও কার্যকর বাস্তবায়নের মাধ্যমে দীর্ঘমেয়াদী ইতিবাচক পরিবর্তন আনা সম্ভব।</p><blockquote>“জনস্বার্থ ও স্বচ্ছতা নিশ্চিত করাই আধুনিক নীতিনির্ধারণের মূল চাবিকাঠি।” — বিশ্লেষক</blockquote><p>আগামী কয়েক সপ্তাহের মধ্যে এ সংক্রান্ত বিস্তারিত রোডম্যাপ প্রকাশ করা হবে বলে দায়িত্বশীল সূত্র নিশ্চিত করেছে।</p>`,
    featured_image_url: p.image_url,
    featured_image_caption: `${p.title} — ফাইল ছবি`,
    featured_image_alt: p.title,
    primary_category_id: catMap.get(p.cat_slug) ?? null,
    author_id: authMap.get(p.author_slug) ?? null,
    status: 'published',
    is_featured: p.is_featured,
    is_breaking: p.is_breaking,
    breaking_priority: p.breaking_priority,
    is_editors_choice: p.is_editors_choice,
    editors_choice_order: p.editors_choice_order,
    homepage_slot: p.homepage_slot,
    reading_time_minutes: p.reading_time_minutes,
    view_count: p.view_count,
    published_at: new Date(Date.now() - p.hours_ago * 3600 * 1000).toISOString(),
  }));

  const { error: postErr } = await supabase
    .from('posts')
    .upsert(postRows, { onConflict: 'slug', ignoreDuplicates: true });

  if (postErr) {
    console.error('Failed to seed posts:', postErr);
    process.exit(1);
  }

  const videoRows = VIDEOS.map((v) => ({
    title: v.title,
    slug: v.slug,
    description: v.description,
    provider: v.provider,
    video_url: v.video_url,
    thumbnail_url: v.thumbnail_url,
    duration: v.duration,
    category_id: catMap.get(v.cat_slug) ?? null,
    author_id: authMap.get(v.author_slug) ?? null,
    status: 'published',
    is_featured: v.is_featured,
    view_count: v.view_count,
    published_at: new Date(Date.now() - v.hours_ago * 3600 * 1000).toISOString(),
  }));

  const { error: vidErr } = await supabase
    .from('videos')
    .upsert(videoRows, { onConflict: 'slug', ignoreDuplicates: true });

  if (vidErr) {
    console.error('Failed to seed videos:', vidErr);
    process.exit(1);
  }

  console.log(`Seeded ${postRows.length} posts and ${videoRows.length} videos successfully!`);
}

run();
