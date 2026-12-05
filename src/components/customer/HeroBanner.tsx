'use client';

import React, { useState, useEffect } from 'react';
import { useCafe } from '@/context/CafeContext';
import { Flame, ChevronLeft, ChevronRight } from 'lucide-react';

const DEFAULT_HERO_SLIDES = [
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1400&q=80',
];

export default function HeroBanner() {
  const { settings } = useCafe();
  const slides =
    settings.heroBanners && settings.heroBanners.length > 0
      ? settings.heroBanners
      : DEFAULT_HERO_SLIDES;

  const [currentIndex, setCurrentIndex] = useState(0);
  const activeIndex = slides.length > 0 ? currentIndex % slides.length : 0;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="group relative overflow-hidden rounded-3xl border border-slate-200/80 shadow-xs">
      {/* Layer Background Slide Foto */}
      {slides.map((src, idx) => (
        <img
          key={`${idx}-${src.slice(0, 24)}`}
          src={src}
          alt={`${settings.cafeName} Slide ${idx + 1}`}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
            idx === activeIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
          }`}
        />
      ))}

      {/* Overlay Gelap */}
      <div className="absolute inset-0 bg-slate-950/55" />

      {/* Konten Utama Banner */}
      <div className="relative z-10 p-5 sm:p-8 pb-8 sm:pb-10">
        <div className="space-y-1.5 sm:space-y-2.5 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-rose-500 text-white text-[11px] sm:text-xs font-bold shadow-xs">
            <Flame className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-white text-white" />
            <span>Promo Hari Ini • Diskon 15% Pakai QRIS</span>
          </div>
          <h2 className="text-lg sm:text-3xl font-extrabold tracking-tight leading-snug text-white">
            Nikmati Kopi Pilihan & Sajian Hangat Langsung ke Mejamu
          </h2>
          <p className="text-[11px] sm:text-sm text-slate-200 leading-relaxed line-clamp-2 sm:line-clamp-none">
            Pesan mudah tanpa antre. Pilih varian, atur takaran gula, dan tulis catatan khusus
            untuk barista kami.
          </p>
        </div>
      </div>

      {/* Tombol Panah Navigasi Kiri & Kanan */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Slide Sebelumnya"
            className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-slate-800 items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-sm cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Slide Berikutnya"
            className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-slate-800 items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-sm cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="absolute bottom-2.5 inset-x-0 z-20 flex items-center justify-center gap-1.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Pilih Slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex ? 'w-5 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}