import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/components/AppProvider';
import { Navbar } from '@/components/Navbar';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Bijuka — Verified Multilingual Farmer Advisory & Scheme Copilot',
  description:
    'Voice-first farmer advisory and scheme-access copilot with dated official citations, Policy-as-Code YAML eligibility rules, conflict detection, and KVK/CSC Case Packet escalation.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#166534',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="antialiased flex min-h-screen flex-col">
        <AppProvider>
          <Navbar />
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
            {children}
          </main>
          <footer className="border-t border-[#d5e0d0] bg-[#eef3ea] py-5 text-center text-xs text-[#4b6050]">
            <div className="mx-auto max-w-6xl px-4 space-y-1">
              <p className="font-medium text-[#2c3f31]">
                Bijuka · Team Ai_larpers (ID 257) · Problem Statement AG-07 · TechFiesta&apos;27, SCTR&apos;s PICT Pune
              </p>
              <p>
                Preliminary guidance only — not a final government decision. Always verify and apply on official portals (pmkisan.gov.in, pmfby.gov.in, rbi.org.in).
              </p>
            </div>
          </footer>
        </AppProvider>
      </body>
    </html>
  );
}
