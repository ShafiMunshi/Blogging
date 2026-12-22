import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { newsletterSubscribeSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = newsletterSubscribeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'সঠিক ইমেইল দিন।' },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: 'ডাটাবেস এখনো কনফিগার করা হয়নি। Supabase সংযোগ করুন।' },
        { status: 503 }
      );
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
    }

    const { error } = await supabase.from('newsletter_subscribers').insert({
      email: parsed.data.email,
      name: parsed.data.name || null,
      status: 'active',
    });

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { error: 'এই ইমেইল ঠিকানাটি ইতোমধ্যে সাবস্ক্রাইব করা আছে।' },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: 'সাবস্ক্রিপশন সংরক্ষণ করা যায়নি।' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'ধন্যবাদ! আপনি সফলভাবে ভ্যান্টেজ নিউজের নিউজলেটারে যুক্ত হয়েছেন।',
    });
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
}
