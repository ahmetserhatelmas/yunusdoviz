import type { Metadata } from 'next';

import './globals.css';

export const metadata: Metadata = {
  title: 'Yunus Döviz Duyuru',
  description: 'İzin veren kullanıcılara bildirim gönder',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
