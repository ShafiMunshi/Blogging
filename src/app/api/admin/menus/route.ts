import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireApiAuth, writeAuditLog } from '@/lib/auth/server';
import { revalidateSiteContent } from '@/lib/cache/revalidate';

export async function GET() {
  const auth = await requireApiAuth('admin');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  let { data: menu } = await supabase
    .from('navigation_menus')
    .select('*')
    .eq('location', 'header')
    .limit(1)
    .maybeSingle();

  if (!menu) {
    const { data: created } = await supabase
      .from('navigation_menus')
      .insert({ name: 'প্রধান মেনু', slug: 'main-header', location: 'header', is_active: true })
      .select('*')
      .single();
    menu = created;
  }

  const { data: items } = await supabase
    .from('navigation_items')
    .select('*')
    .eq('menu_id', menu.id)
    .order('display_order', { ascending: true });

  return NextResponse.json({ menu, items: items ?? [] });
}

export async function PUT(request: Request) {
  const auth = await requireApiAuth('admin');
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });

  try {
    const body = await request.json();
    const { menuId, items } = body as {
      menuId: string;
      items: Array<{
        id?: string;
        parent_id?: string | null;
        label: string;
        item_type: 'category' | 'page' | 'custom';
        category_id?: string | null;
        page_id?: string | null;
        custom_url?: string | null;
        open_in_new_tab?: boolean;
        display_order: number;
        is_active: boolean;
      }>;
    };

    if (!menuId || !Array.isArray(items)) {
      return NextResponse.json({ error: 'Invalid menu payload' }, { status: 400 });
    }

    // Replace items atomically for this menu
    await supabase.from('navigation_items').delete().eq('menu_id', menuId);

    if (items.length > 0) {
      const { error } = await supabase.from('navigation_items').insert(
        items.map((item, idx) => ({
          menu_id: menuId,
          parent_id: item.parent_id || null,
          label: item.label.trim(),
          item_type: item.item_type,
          category_id: item.item_type === 'category' ? item.category_id || null : null,
          page_id: item.item_type === 'page' ? item.page_id || null : null,
          custom_url: item.item_type === 'custom' ? item.custom_url || '/' : null,
          open_in_new_tab: Boolean(item.open_in_new_tab),
          display_order: idx,
          is_active: item.is_active !== false,
        }))
      );
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await writeAuditLog({
      actorId: auth.profile.id,
      actorEmail: auth.profile.email,
      action: 'menu.update',
      entityType: 'navigation_menu',
      entityId: menuId,
      metadata: { itemCount: items.length },
    });

    revalidateSiteContent();
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}
