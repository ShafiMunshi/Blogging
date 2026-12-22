import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getStaticPageBySlug } from '@/features/public/queries';
import { sanitizeHtml } from '@/lib/utils/bangla';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getStaticPageBySlug(slug);
  if (!page) return { title: 'পেজ পাওয়া যায়নি' };
  return {
    title: page.seo_title || page.title,
    description: page.seo_description || page.excerpt,
  };
}

export default async function StaticContentPage({ params }: Props) {
  const { slug } = await params;
  const page = await getStaticPageBySlug(slug);
  if (!page) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <article className="bg-white border border-gray-200 rounded-sm p-6 sm:p-10">
        <h1 className="bengali-heading text-2xl sm:text-3xl font-bold text-navy-900 pb-4 mb-6 border-b-2 border-brand-red">
          {page.title}
        </h1>
        <div
          className="prose prose-base sm:prose-lg max-w-none bengali-body prose-headings:font-heading prose-headings:text-navy-900 prose-a:text-brand-red"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.content) }}
        />
      </article>
    </div>
  );
}
