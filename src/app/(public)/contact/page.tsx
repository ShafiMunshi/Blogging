import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { getWebsiteSettings } from '@/features/public/queries';
import { getServerLocale } from '@/lib/i18n/server';
import { getTranslations } from '@/lib/i18n/translations';
import { ContactForm } from '@/components/public/ContactForm';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact the newsroom and commercial desk',
};

export default async function ContactPage() {
  const [settings, locale] = await Promise.all([getWebsiteSettings(), getServerLocale()]);
  const t = getTranslations(locale);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="pb-4 mb-8 border-b-2 border-brand-red">
        <h1 className="bengali-heading text-2xl sm:text-3xl font-bold text-navy-900">
          {t.public.contactHeading}
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          {t.public.contactSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-sm p-6 sm:p-8">
          <h2 className="bengali-heading text-lg font-bold text-navy-900 mb-4">{t.public.contactSend}</h2>
          <ContactForm />
        </div>

        <div className="lg:col-span-5 bg-navy-900 text-white rounded-sm p-6 sm:p-8 space-y-5 h-fit">
          <h2 className="bengali-heading text-lg font-bold text-white pb-2 border-b border-white/15">
            {locale === 'bn' ? 'বার্তাকক্ষের ঠিকানা' : 'Newsroom Address'}
          </h2>
          {settings.general.address && (
            <div className="flex items-start gap-3 text-sm text-gray-200">
              <MapPin className="w-5 h-5 text-brand-red shrink-0 mt-0.5" />
              <span>{settings.general.address}</span>
            </div>
          )}
          {settings.general.phone && (
            <div className="flex items-center gap-3 text-sm text-gray-200">
              <Phone className="w-5 h-5 text-brand-red shrink-0" />
              <span>{settings.general.phone}</span>
            </div>
          )}
          {settings.general.contactEmail && (
            <div className="flex items-center gap-3 text-sm text-gray-200">
              <Mail className="w-5 h-5 text-brand-red shrink-0" />
              <a href={`mailto:${settings.general.contactEmail}`} className="hover:underline">
                {settings.general.contactEmail}
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
