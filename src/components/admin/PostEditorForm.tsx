'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, Image as ImageIcon, Save } from 'lucide-react';
import type { Author, Category, HomepageSlot, Post, PostStatus, UserRole } from '@/types/database';
import { canPublishPost } from '@/lib/auth/permissions';
import { generateSlug, utcToLocalInputValue } from '@/lib/utils/bangla';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { MediaPickerModal } from '@/components/admin/MediaPickerModal';

interface PostEditorFormProps {
  initialPost?: Post & { tagNames?: string[] };
  categories: Category[];
  authors: Author[];
  userRole: UserRole;
  timezone?: string;
}

export function PostEditorForm({
  initialPost,
  categories,
  authors,
  userRole,
  timezone = 'Asia/Dhaka',
}: PostEditorFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialPost?.id);
  const allowPublish = canPublishPost(userRole);

  const [title, setTitle] = useState(initialPost?.title ?? '');
  const [slug, setSlug] = useState(initialPost?.slug ?? '');
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt ?? '');
  const [content, setContent] = useState(initialPost?.content ?? '');
  const [featuredImageUrl, setFeaturedImageUrl] = useState(initialPost?.featured_image_url ?? '');
  const [featuredImageCaption, setFeaturedImageCaption] = useState(
    initialPost?.featured_image_caption ?? ''
  );
  const [featuredImageAlt, setFeaturedImageAlt] = useState(initialPost?.featured_image_alt ?? '');
  const [primaryCategoryId, setPrimaryCategoryId] = useState(
    initialPost?.primary_category_id ?? categories[0]?.id ?? ''
  );
  const [authorId, setAuthorId] = useState(initialPost?.author_id ?? authors[0]?.id ?? '');
  const [tagsInput, setTagsInput] = useState((initialPost?.tagNames ?? []).join(', '));
  const [status, setStatus] = useState<PostStatus>(initialPost?.status ?? 'draft');
  const [homepageSlot, setHomepageSlot] = useState<HomepageSlot>(
    initialPost?.homepage_slot ?? 'none'
  );
  const [isFeatured, setIsFeatured] = useState(initialPost?.is_featured ?? false);
  const [isBreaking, setIsBreaking] = useState(initialPost?.is_breaking ?? false);
  const [breakingPriority, setBreakingPriority] = useState(initialPost?.breaking_priority ?? 0);
  const [isEditorsChoice, setIsEditorsChoice] = useState(initialPost?.is_editors_choice ?? false);
  const [videoUrl, setVideoUrl] = useState(initialPost?.video_url ?? '');
  const [publishedAtLocal, setPublishedAtLocal] = useState(
    utcToLocalInputValue(initialPost?.published_at, timezone)
  );
  const [scheduledAtLocal, setScheduledAtLocal] = useState(
    utcToLocalInputValue(initialPost?.scheduled_at, timezone)
  );
  const [seoTitle, setSeoTitle] = useState(initialPost?.seo_title ?? '');
  const [seoDescription, setSeoDescription] = useState(initialPost?.seo_description ?? '');
  const [seoKeywords, setSeoKeywords] = useState((initialPost?.seo_keywords ?? []).join(', '));
  const [canonicalUrl, setCanonicalUrl] = useState(initialPost?.canonical_url ?? '');

  const [mediaOpen, setMediaOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    const payload = {
      title,
      slug: slug || generateSlug(title),
      excerpt,
      content,
      featured_image_url: featuredImageUrl || null,
      featured_image_caption: featuredImageCaption || null,
      featured_image_alt: featuredImageAlt || null,
      primary_category_id: primaryCategoryId,
      author_id: authorId || null,
      tag_names: tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      status: allowPublish ? status : 'draft',
      is_featured: isFeatured,
      is_breaking: isBreaking,
      breaking_priority: Number(breakingPriority) || 0,
      is_editors_choice: isEditorsChoice,
      homepage_slot: homepageSlot,
      video_url: videoUrl || null,
      published_at: publishedAtLocal ? new Date(publishedAtLocal).toISOString() : null,
      scheduled_at: scheduledAtLocal ? new Date(scheduledAtLocal).toISOString() : null,
      seo_title: seoTitle || null,
      seo_description: seoDescription || null,
      seo_keywords: seoKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
      canonical_url: canonicalUrl || null,
    };

    try {
      const url = isEdit ? `/api/admin/posts/${initialPost!.id}` : '/api/admin/posts';
      const method = isEdit ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'সংরক্ষণ করা যায়নি।');
        setSaving(false);
        return;
      }

      setSuccess('সংবাদ সফলভাবে সংরক্ষিত হয়েছে!');
      if (!isEdit && data.post?.id) {
        router.push(`/admin/posts/${data.post.id}/edit`);
      } else {
        router.refresh();
      }
    } catch {
      setError('নেটওয়ার্ক ত্রুটি হয়েছে।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="bengali-heading text-2xl font-bold text-navy-900">
            {isEdit ? 'সংবাদ সম্পাদনা করুন' : 'নতুন সংবাদ তৈরি করুন'}
          </h1>
          {isEdit && initialPost && (
            <p className="text-xs text-gray-500 mt-0.5">
              তৈরি: {new Date(initialPost.created_at).toLocaleString()} | সর্বশেষ আপডেট:{' '}
              {new Date(initialPost.updated_at).toLocaleString()}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isEdit && initialPost?.slug && (
            <Link
              href={`/news/${initialPost.slug}?preview=1`}
              target="_blank"
              className="inline-flex items-center gap-1.5 h-9 px-3 border border-gray-300 bg-white rounded-sm text-xs font-semibold text-gray-700 hover:bg-gray-50"
            >
              <Eye className="w-4 h-4" />
              <span>প্রিভিউ</span>
            </Link>
          )}
          <Button type="submit" variant="destructive" disabled={saving}>
            <Save className="w-4 h-4" />
            <span>{saving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}</span>
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-sm">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Main Editor */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white border border-gray-200 rounded-sm p-5 space-y-4">
            <div>
              <Label htmlFor="post-title">সংবাদের শিরোনাম *</Label>
              <Input
                id="post-title"
                required
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!isEdit && !slug) setSlug(generateSlug(e.target.value));
                }}
                placeholder="শিরোনাম লিখুন..."
                className="text-base font-semibold h-11"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="post-slug">URL স্লাগ (Slug)</Label>
                <button
                  type="button"
                  onClick={() => setSlug(generateSlug(title))}
                  className="text-[11px] text-brand-red hover:underline mb-1"
                >
                  শিরোনাম থেকে তৈরি করুন
                </button>
              </div>
              <Input
                id="post-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="url-friendly-slug"
              />
            </div>

            <div>
              <Label htmlFor="post-excerpt">সংক্ষিপ্ত বিবরণ (Excerpt)</Label>
              <Textarea
                id="post-excerpt"
                rows={3}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="সংবাদের মূল সারমর্ম..."
              />
            </div>

            <div>
              <Label>বিস্তারিত সংবাদ (Rich Text Editor)</Label>
              <RichTextEditor value={content} onChange={setContent} />
            </div>
          </div>

          {/* SEO Metadata */}
          <div className="bg-white border border-gray-200 rounded-sm p-5 space-y-4">
            <h2 className="bengali-heading text-base font-bold text-navy-900 border-b border-gray-200 pb-2">
              এসইও (SEO) মেটাডেটা
            </h2>
            <div>
              <Label htmlFor="seo-title">SEO টাইটেল</Label>
              <Input
                id="seo-title"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="খালি রাখলে সংবাদের শিরোনাম ব্যবহৃত হবে"
              />
            </div>
            <div>
              <Label htmlFor="seo-desc">SEO বিবরণ</Label>
              <Textarea
                id="seo-desc"
                rows={2}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="সার্চ ইঞ্জিনের জন্য মেটা বিবরণ"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="seo-keywords">SEO কীওয়ার্ড (কমা দিয়ে আলাদা)</Label>
                <Input
                  id="seo-keywords"
                  value={seoKeywords}
                  onChange={(e) => setSeoKeywords(e.target.value)}
                  placeholder="বাংলাদেশ, অর্থনীতি, ভ্যান্টেজ নিউজ"
                />
              </div>
              <div>
                <Label htmlFor="canonical-url">ক্যানোনিকাল URL (ঐচ্ছিক)</Label>
                <Input
                  id="canonical-url"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Publishing Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          {/* Publishing & Dates */}
          <div className="bg-white border border-gray-200 rounded-sm p-5 space-y-4">
            <h2 className="bengali-heading text-base font-bold text-navy-900 border-b border-gray-200 pb-2">
              প্রকাশনা ও তারিখ
            </h2>

            <div>
              <Label htmlFor="post-status">অবস্থা (Status)</Label>
              <select
                id="post-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as PostStatus)}
                disabled={!allowPublish}
                className="w-full h-9 px-3 border border-gray-300 rounded-sm text-sm bg-white"
              >
                <option value="draft">খসড়া (Draft)</option>
                {allowPublish && <option value="published">প্রকাশিত (Published)</option>}
                {allowPublish && <option value="scheduled">নির্ধারিত সময় (Scheduled)</option>}
                {allowPublish && <option value="archived">আর্কাইভ (Archived)</option>}
              </select>
              {!allowPublish && (
                <p className="text-[11px] text-amber-700 mt-1">
                  লেখক হিসেবে আপনি কেবল খসড়া সংরক্ষণ করতে পারবেন। সম্পাদক প্রকাশ করবেন।
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="published-at">প্রদর্শিত প্রকাশের তারিখ ও সময় (স্বতন্ত্র)</Label>
              <Input
                id="published-at"
                type="datetime-local"
                value={publishedAtLocal}
                onChange={(e) => setPublishedAtLocal(e.target.value)}
              />
              <p className="text-[11px] text-gray-500 mt-1">
                তৈরির তারিখ পরিবর্তন না করেই যেকোনো প্রকাশের তারিখ নির্ধারণ করতে পারবেন।
              </p>
            </div>

            {status === 'scheduled' && (
              <div>
                <Label htmlFor="scheduled-at">শিডিউল প্রকাশের সময় *</Label>
                <Input
                  id="scheduled-at"
                  type="datetime-local"
                  required
                  value={scheduledAtLocal}
                  onChange={(e) => setScheduledAtLocal(e.target.value)}
                />
              </div>
            )}

            <div>
              <Label htmlFor="post-category">প্রধান বিভাগ *</Label>
              <select
                id="post-category"
                required
                value={primaryCategoryId}
                onChange={(e) => setPrimaryCategoryId(e.target.value)}
                className="w-full h-9 px-3 border border-gray-300 rounded-sm text-sm bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="post-author">প্রতিবেদক / লেখক</Label>
              <select
                id="post-author"
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                className="w-full h-9 px-3 border border-gray-300 rounded-sm text-sm bg-white"
              >
                <option value="">নির্বাচন করুন</option>
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.designation})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="post-tags">ট্যাগ (কমা দিয়ে আলাদা করুন)</Label>
              <Input
                id="post-tags"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="ঢাকা, অর্থনীতি, বাজেট"
              />
            </div>
          </div>

          {/* Homepage Placement & Flags */}
          <div className="bg-white border border-gray-200 rounded-sm p-5 space-y-3">
            <h2 className="bengali-heading text-base font-bold text-navy-900 border-b border-gray-200 pb-2">
              হোমপেজ প্লেসমেন্ট
            </h2>

            <div>
              <Label htmlFor="homepage-slot">হিরো স্লট</Label>
              <select
                id="homepage-slot"
                value={homepageSlot}
                onChange={(e) => setHomepageSlot(e.target.value as HomepageSlot)}
                className="w-full h-9 px-3 border border-gray-300 rounded-sm text-sm bg-white"
              >
                <option value="none">সাধারণ (কোনো বিশেষ স্লট নয়)</option>
                <option value="hero_main">মূল ফিচার্ড হিরো (বাম পাশ)</option>
                <option value="hero_secondary">শীর্ষ সংবাদ তালিকা (ডান পাশ)</option>
                <option value="editors_choice">সম্পাদকের পছন্দ</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isBreaking}
                onChange={(e) => setIsBreaking(e.target.checked)}
              />
              <span>ব্রেকিং নিউজ টিকারে দেখান</span>
            </label>

            {isBreaking && (
              <div>
                <Label htmlFor="breaking-priority">ব্রেকিং অগ্রাধিকার (বেশি সংখ্যা = আগে)</Label>
                <Input
                  id="breaking-priority"
                  type="number"
                  value={breakingPriority}
                  onChange={(e) => setBreakingPriority(Number(e.target.value))}
                />
              </div>
            )}

            <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
              />
              <span>ফিচার্ড সংবাদ</span>
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isEditorsChoice}
                onChange={(e) => setIsEditorsChoice(e.target.checked)}
              />
              <span>সম্পাদকের পছন্দ (Editor&apos;s Choice)</span>
            </label>
          </div>

          {/* Featured Image */}
          <div className="bg-white border border-gray-200 rounded-sm p-5 space-y-3">
            <h2 className="bengali-heading text-base font-bold text-navy-900 border-b border-gray-200 pb-2">
              ফিচার্ড ছবি
            </h2>

            {featuredImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={featuredImageUrl}
                alt={featuredImageAlt || 'Featured preview'}
                className="w-full aspect-video object-cover rounded-sm border border-gray-200"
              />
            )}

            <div className="flex gap-2">
              <Input
                value={featuredImageUrl}
                onChange={(e) => setFeaturedImageUrl(e.target.value)}
                placeholder="ছবির URL বা লাইব্রেরি থেকে বাছুন"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => setMediaOpen(true)}
                className="shrink-0"
              >
                <ImageIcon className="w-4 h-4" />
              </Button>
            </div>

            <div>
              <Label htmlFor="img-caption">ছবির ক্যাপশন</Label>
              <Input
                id="img-caption"
                value={featuredImageCaption}
                onChange={(e) => setFeaturedImageCaption(e.target.value)}
                placeholder="ছবি: ভ্যান্টেজ নিউজ"
              />
            </div>
            <div>
              <Label htmlFor="img-alt">Alt Text</Label>
              <Input
                id="img-alt"
                value={featuredImageAlt}
                onChange={(e) => setFeaturedImageAlt(e.target.value)}
                placeholder="ছবির সংক্ষিপ্ত বর্ণনা"
              />
            </div>
            <div>
              <Label htmlFor="post-video-url">ভিডিও URL (ঐচ্ছিক)</Label>
              <Input
                id="post-video-url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/..."
              />
            </div>
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        onSelect={(media) => {
          setFeaturedImageUrl(media.public_url);
          if (!featuredImageAlt && media.alt_text) setFeaturedImageAlt(media.alt_text);
          if (!featuredImageCaption && media.caption) setFeaturedImageCaption(media.caption);
        }}
      />
    </form>
  );
}
