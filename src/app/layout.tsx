import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { CafeProvider } from '@/context/CafeContext';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Kopi Senja & Ruang | Self-Order & POS System',
  description: 'Sistem pemesanan kafe digital dan dashboard kasir real-time.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className={`${jakarta.className} antialiased bg-slate-50 text-slate-900`}>
        <CafeProvider>{children}</CafeProvider>
      </body>
    </html>
  );
}