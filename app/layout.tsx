import type {Metadata, Viewport} from 'next';
import { Suspense } from 'react';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css'; // Global styles
import { AuthProvider } from '@/hooks/use-auth';
import { TrackerProvider } from '@/hooks/use-tracker';
import { LocaleProvider } from '@/hooks/use-locale';
import Navbar from '@/components/Navbar';
import PWARegister from '@/components/PWARegister';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Taabo Cargo',
  description: 'Multi-package tracking and logistics for Taabo Cargo.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Taabo Cargo',
  },
  icons: {
    icon: '/taabo-cargo-logo.png',
    apple: '/taabo-cargo-logo.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body suppressHydrationWarning className="font-sans antialiased bg-[var(--bg)] text-[var(--text)]">
        <LocaleProvider locale="en">
          <AuthProvider>
            <TrackerProvider>
            <PWARegister />
            <Suspense fallback={<header className="sticky top-0 z-40 w-full h-16 bg-[var(--bg)] border-b border-[var(--border)]" />}>
              <Navbar />
            </Suspense>
            {children}
            </TrackerProvider>
          </AuthProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
