import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getStorageBucket } from '@/lib/supabase/config';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/x-icon',
  'image/vnd.microsoft.icon',
]);

const ALLOWED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm']);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50MB

export async function GET(request: Request) {
  const auth = await requireApiAuth('author');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') || '';
  const q = searchParams.get('q')?.trim() || '';

  let query = supabase
    .from('media')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (type && ['image', 'video', 'document'].includes(type)) {
    query = query.eq('media_type', type);
  }
  if (q) {
    const safe = q.replace(/[%_]/g, '');
    query = query.or(`file_name.ilike.%${safe}%,alt_text.ilike.%${safe}%,caption.ilike.%${safe}%`);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ media: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth('author');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folder = String(formData.get('folder') || 'editorial').replace(/[^a-z0-9_-]/gi, '');
    const altText = String(formData.get('alt_text') || '').trim();
    const caption = String(formData.get('caption') || '').trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'কোনো ফাইল নির্বাচন করা হয়নি।' }, { status: 400 });
    }

    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
    const isVideo = ALLOWED_VIDEO_TYPES.has(file.type);

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: 'অনুমোদিত ফাইল ফরম্যাট: JPG, PNG, WebP, GIF, SVG, ICO, MP4, WebM।' },
        { status: 400 }
      );
    }

    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: `ফাইলের আকার সর্বাধিক ${isVideo ? '৫০MB' : '১০MB'} হতে পারবে।` },
        { status: 400 }
      );
    }

    const now = new Date();
    const year = now.getUTCFullYear();
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
    const storagePath = `${isVideo ? 'videos' : 'images'}/${folder}/${year}/${month}/${Date.now()}-${safeName}`;
    const bucket = getStorageBucket();

    const buffer = Buffer.from(await file.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 });
    }

    const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(storagePath);

    const { data: mediaRow, error: dbError } = await supabase
      .from('media')
      .insert({
        file_name: file.name,
        storage_path: storagePath,
        bucket,
        public_url: urlData.publicUrl,
        mime_type: file.type,
        file_size: file.size,
        media_type: isVideo ? 'video' : 'image',
        alt_text: altText,
        caption,
        uploaded_by: auth.profile.id,
      })
      .select('*')
      .single();

    if (dbError) {
      return NextResponse.json({ error: dbError.message }, { status: 500 });
    }

    await writeAuditLog({
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      action: 'media.upload',
      entityType: 'media',
      entityId: mediaRow.id,
      metadata: { file_name: file.name, storage_path: storagePath },
    });

    return NextResponse.json({ media: mediaRow }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
