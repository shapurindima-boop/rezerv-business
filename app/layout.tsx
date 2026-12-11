import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/manrope';

import './globals.css';

export const metadata: Metadata = {
  title: 'РЕЗЕРВ. — диагностика роста бизнеса',
  description: 'Узнайте, сколько денег ваш бизнес оставляет на столе. Бесплатная диагностика и план действий на 7 дней.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon-192.png', apple: '/icon-192.png' },
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent' },
  other: { 'page-type': 'software', 'site-kind': 'software' },
};
export const viewport: Viewport = { themeColor: '#03100E', colorScheme: 'dark', viewportFit: 'cover' };

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru" data-type="software"><body>{children}</body></html>;
}
