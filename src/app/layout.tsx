import type { Metadata } from 'next';
import { Poppins, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { CafeProvider } from '@/context/CafeContext';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-poppins',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  description: 'Sistem pemesanan kafe digital dan dashboard kasir real-time.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${poppins.variable} ${jetbrains.variable}`}>
      <body className={`${poppins.className} antialiased bg-slate-50 text-slate-900`}>
        <CafeProvider>{children}</CafeProvider>
      </body>
    </html>
  );
}