export type UserRole = 'super_admin' | 'admin' | 'editor' | 'author';
export type PostStatus = 'draft' | 'scheduled' | 'published' | 'archived';
export type HomepageSlot = 'none' | 'hero_main' | 'hero_secondary' | 'editors_choice';
export type AdPosition =
  | 'header_below_ticker'
  | 'homepage_below_hero'
  | 'sidebar_top'
  | 'sidebar_middle'
  | 'article_top'
  | 'article_inline'
  | 'footer_top';
export type AdType = 'image' | 'html';
export type MediaType = 'image' | 'video' | 'document';
export type VideoProvider = 'youtube' | 'vimeo' | 'upload';
export type SubscriberStatus = 'active' | 'unsubscribed' | 'bounced';
export type NavItemType = 'category' | 'page' | 'custom';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Author {
  id: string;
  profile_id: string | null;
  name: string;
  slug: string;
  designation: string;
  bio: string;
  avatar_url: string | null;
  email: string | null;
  social_links: Record<string, string>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  color: string;
  parent_id: string | null;
  display_order: number;
  is_active: boolean;
  show_on_homepage: boolean;
  homepage_order: number;
  created_at: string;
  updated_at: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image_url: string | null;
  featured_image_caption: string | null;
  featured_image_alt: string | null;
  additional_images: Array<{ url: string; caption?: string; alt?: string }>;
  primary_category_id: string | null;
  author_id: string | null;
  created_by: string | null;
  updated_by: string | null;
  status: PostStatus;
  is_featured: boolean;
  is_breaking: boolean;
  breaking_priority: number;
  is_editors_choice: boolean;
  editors_choice_order: number;
  homepage_slot: HomepageSlot;
  video_url: string | null;
  video_thumbnail_url: string | null;
  reading_time_minutes: number;
  view_count: number;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string[];
  canonical_url: string | null;
  og_image_url: string | null;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  scheduled_at: string | null;
  deleted_at: string | null;
  // Joined relations
  category?: Category | null;
  author?: Author | null;
  tags?: Tag[];
}

export interface MediaItem {
  id: string;
  file_name: string;
  storage_path: string;
  bucket: string;
  public_url: string;
  mime_type: string;
  file_size: number;
  media_type: MediaType;
  width: number | null;
  height: number | null;
  alt_text: string;
  caption: string;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface VideoPost {
  id: string;
  title: string;
  slug: string;
  description: string;
  provider: VideoProvider;
  video_url: string;
  thumbnail_url: string | null;
  duration: string | null;
  category_id: string | null;
  author_id: string | null;
  status: PostStatus;
  is_featured: boolean;
  view_count: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  deleted_at: string | null;
  category?: Category | null;
  author?: Author | null;
}

export interface Advertisement {
  id: string;
  name: string;
  ad_type: AdType;
  position: AdPosition;
  desktop_image_url: string | null;
  mobile_image_url: string | null;
  html_content: string | null;
  destination_url: string | null;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  display_order: number;
  impressions: number;
  clicks: number;
  created_at: string;
  updated_at: string;
}

export interface StaticPage {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  seo_title: string | null;
  seo_description: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface NavigationMenu {
  id: string;
  name: string;
  slug: string;
  location: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface NavigationItem {
  id: string;
  menu_id: string;
  parent_id: string | null;
  label: string;
  item_type: NavItemType;
  category_id: string | null;
  page_id: string | null;
  custom_url: string | null;
  open_in_new_tab: boolean;
  display_order: number;
  is_active: boolean;
  href?: string;
  children?: NavigationItem[];
  category?: { slug: string; name: string } | null;
  page?: { slug: string; title: string } | null;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  name: string | null;
  status: SubscriberStatus;
  unsubscribe_token: string;
  subscribed_at: string;
  unsubscribed_at: string | null;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface BrandingSettings {
  siteName: string;
  siteNameEn: string;
  tagline: string;
  logoContent?: string;
  logoUploadedAt?: string;
  desktopLogoUrl: string;
  mobileLogoUrl: string;
  darkLogoUrl: string;
  footerLogoUrl: string;
  faviconUrl: string;
  defaultOgImageUrl: string;
}

export interface AppearanceSettings {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  headerBg: string;
  footerBg: string;
  fontFamily: string;
}

export interface GeneralSettings {
  defaultLanguage: 'bn' | 'en';
  showEnglishDate: boolean;
  timezone: string;
  dateFormat: string;
  contactEmail: string;
  phone: string;
  address: string;
  aboutText: string;
  copyrightText: string;
}

export interface SocialSettings {
  facebook: string;
  youtube: string;
  instagram: string;
  linkedin: string;
  twitter: string;
}

export interface HomepageSettings {
  breakingTickerEnabled: boolean;
  breakingTickerLabel: string;
  showVideoSection: boolean;
  videoSectionTitle: string;
  showEditorsChoice: boolean;
  editorsChoiceTitle: string;
  editorsChoiceCount: number;
  articlesPerCategorySection: number;
  showSidebarMostRead: boolean;
  showSidebarTrending: boolean;
  showSidebarPopular: boolean;
  showNewsletter: boolean;
}

export interface SeoSettings {
  defaultTitle: string;
  defaultDescription: string;
  defaultKeywords: string[];
  googleVerification: string;
  robotsIndex: boolean;
}

export interface WebsiteSettingsBundle {
  branding: BrandingSettings;
  appearance: AppearanceSettings;
  general: GeneralSettings;
  social: SocialSettings;
  homepage: HomepageSettings;
  seo: SeoSettings;
}
