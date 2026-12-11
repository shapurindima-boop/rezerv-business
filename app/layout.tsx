import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/manrope';
import { releaseAddress } from '../lib/site';

import './globals.css';

const title = 'РЕЗЕРВ. — диагностика роста бизнеса';
const description = 'Узнайте, сколько денег ваш бизнес оставляет на столе. Бесплатная диагностика и план действий на 7 дней.';
const publicUrl = releaseAddress(process.env.NEXT_PUBLIC_REZERV_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL);
const cover = publicUrl ? new URL('social-preview.png', publicUrl).href : undefined;
const coverAlt = 'РЕЗЕРВ. — бесплатная диагностика роста бизнеса';

export const metadata: Metadata = {
  title,
  description,
  alternates: publicUrl ? { canonical: publicUrl } : undefined,
  openGraph: {
    type: 'website', siteName: 'РЕЗЕРВ.', locale: 'ru_RU', title, description,
    url: publicUrl || undefined,
    images: cover ? [{ url: cover, width: 1200, height: 630, alt: coverAlt }] : undefined,
  },
  twitter: {
    card: 'summary_large_image', title, description,
    images: cover ? [{ url: cover, alt: coverAlt }] : undefined,
  },
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon-192.png', apple: '/icon-192.png' },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent' },
  other: { 'page-type': 'software', 'site-kind': 'software' },
};
export const viewport: Viewport = { themeColor: '#03100E', colorScheme: 'dark', viewportFit: 'cover' };

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru" data-type="software"><body>{children}</body></html>;
}
