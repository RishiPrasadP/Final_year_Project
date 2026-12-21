import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { AppProviders } from '@/context/AppProviders';
import { AppShell } from '@/components/layout/AppShell';

const inter = localFont({
  src: '../assets/fonts/inter-latin.woff2',
  weight: '400 800',
  style: 'normal',
  variable: '--font-inter',
  display: 'swap',
  fallback: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
});

const notoSansTamil = localFont({
  src: '../assets/fonts/noto-sans-tamil.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-noto-tamil',
  display: 'swap',
  fallback: ['Latha', 'Nirmala UI', 'Tamil Sangam MN', 'sans-serif'],
});

const notoSansDevanagari = localFont({
  src: '../assets/fonts/noto-sans-devanagari.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-noto-devanagari',
  display: 'swap',
  fallback: ['Mangal', 'Nirmala UI', 'Kohinoor Devanagari', 'sans-serif'],
});

const jetbrainsMono = localFont({
  src: '../assets/fonts/jetbrains-mono-latin.woff2',
  weight: '400 700',
  style: 'normal',
  variable: '--font-jetbrains-mono',
  display: 'swap',
  fallback: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
});

export const metadata: Metadata = {
  title: {
    default: 'NyayaSetu — Indian Legal Technology Platform',
    template: '%s | NyayaSetu',
  },
  description:
    'Independent Indian legal technology platform offering AI legal information, statutory awareness (BNS, BNSS, BSA 2023), Legal AI Studio tools, document management, case tracking, and advocate consultations.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${notoSansTamil.variable} ${notoSansDevanagari.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-background text-foreground selection:bg-saffron-500/30 selection:text-navy-950 dark:selection:text-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-navy-900 focus:text-white focus:text-sm focus:font-semibold focus:shadow-elevated"
        >
          Skip to main content
        </a>
        <AppProviders>
          <AppShell>{children}</AppShell>
        </AppProviders>
      </body>
    </html>
  );
}
