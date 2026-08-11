import type { Metadata } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin', 'vietnamese'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
});

import { API_BASE_URL } from '@/lib/api';
import DynamicSeoTitleUpdater from '@/components/ui/DynamicSeoTitleUpdater';

export async function generateMetadata(): Promise<Metadata> {
  let title = 'Trần Hiển - Thiết Kế Nội Thất Đẳng Cấp';
  let description = 'Trần Hiển Interior Design - Đơn vị thiết kế và thi công nội thất biệt thự, chung cư, nhà phố cao cấp.';
  let keywords = 'thiết kế nội thất, nội thất cao cấp, thi công nội thất';

  try {
    const res = await fetch(`${API_BASE_URL}/public/settings/seo`, { next: { revalidate: 10 } });
    const data = await res.json();
    if (data.success && data.data) {
      if (data.data.title) title = data.data.title;
      if (data.data.metaDescription) description = data.data.metaDescription;
      if (data.data.keywords) keywords = data.data.keywords;
    }
  } catch (_err) {
    // fallback
  }

  return {
    title: {
      default: title,
      template: `%s | ${title}`,
    },
    description,
    keywords,
    icons: {
      icon: [
        { url: '/imgs/icon-circle.svg', type: 'image/svg+xml' },
        { url: '/imgs/logoWeb.png', type: 'image/png' },
      ],
      shortcut: '/imgs/icon-circle.svg',
      apple: '/imgs/icon-circle.svg',
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${cormorant.variable} ${manrope.variable}`}>
      <body className="bg-cream-100 text-luxury-dark antialiased font-sans">
        <DynamicSeoTitleUpdater />
        {children}
      </body>
    </html>
  );
}
