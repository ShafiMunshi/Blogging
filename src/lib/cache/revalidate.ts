import { revalidatePath } from 'next/cache';

export function revalidateSiteContent(paths: string[] = []): void {
  try {
    revalidatePath('/', 'layout');
    revalidatePath('/');
    revalidatePath('/videos');
    revalidatePath('/search');
    revalidatePath('/sitemap.xml');

    for (const p of paths) {
      if (p) revalidatePath(p);
    }
  } catch (err) {
    console.error('[Cache] Revalidation warning:', err);
  }
}
