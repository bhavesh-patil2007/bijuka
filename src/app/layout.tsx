import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Fraunces, Noto_Sans_Devanagari, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/components/AppProvider';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const jakarta = Plus_Jakarta_Sans({
  variable: '--font-jakarta',
  subsets: ['latin'],
  display: 'swap',
});

const fraunces = Fraunces({
  variable: '--font-fraunces',
  subsets: ['latin'],
  display: 'swap',
});

const devanagari = Noto_Sans_Devanagari({
  variable: '--font-devanagari',
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Bijuka — Verified Multilingual Farmer Advisory & Scheme Copilot',
  description:
    'Trusted, voice-first farmer advisory and scheme-access copilot in Marathi, Hindi, and English. Official sources only, abstain-first, deterministic YAML eligibility rules.',
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon.svg' },
  openGraph: {
    title: 'Bijuka — Trusted farm & scheme answers you can verify.',
    description:
      'Official sources only · Abstain-first · Policy-as-Code YAML rules decide eligibility · KVK/CSC Case Packet escalation.',
    type: 'website',
    locale: 'en_IN',
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f8f4' },
    { media: '(prefers-color-scheme: dark)', color: '#07130c' },
  ],
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Bijuka',
  applicationCategory: 'UtilityApplication',
  operatingSystem: 'Any (PWA)',
  description:
    'Verified, multilingual (Marathi, Hindi, English), voice-first Farmer Advisory & Scheme-Access Copilot.',
  creator: {
    '@type': 'Organization',
    name: 'Team Ai_larpers (ID 257) — TechFiesta\'27, SCTR\'s PICT Pune',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${fraunces.variable} ${devanagari.variable} ${geistMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="antialiased flex min-h-screen flex-col bg-[var(--bg)] text-[var(--fg)] transition-colors duration-300">
        <AppProvider>
          <Navbar />
          <main className="w-full flex-1">{children}</main>
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
