'use client';

import React, { useState, useEffect } from 'react';
import { useCafe } from '@/context/CafeContext';
import { Wifi, Flame, Star, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';

const DEFAULT_HERO_SLIDES = [
  'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80',
  'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1400&q=80',
];

export default function HeroBanner() {
  const { settings, cafeRatingSummary } = useCafe();
  const slides =
    settings.heroBanners && settings.heroBanners.length > 0
      ? settings.heroBanners
      : DEFAULT_HERO_SLIDES;

  const [currentIndex, setCurrentIndex] = useState(0);

  // Hindari index keluar batas secara langsung tanpa useEffect tambahan
  const activeIndex = slides.length > 0 ? currentIndex % slides.length : 0;

  // Auto-slide setiap 5 detik jika jumlah slide lebih dari 1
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
      {/* Layer Background Slide Foto dengan Transisi Fade Halus */}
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

      {/* Lapisan Overlay Gelap agar Teks Putih Kontras & Mudah Dibaca */}
      <div className="absolute inset-0 bg-slate-950/60" />

      {/* Konten Utama */}
      <div className="relative z-10 p-5 sm:p-8 pb-9 sm:pb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-2.5 max-w-lg">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-bold shadow-xs">
            <Flame className="w-3.5 h-3.5 fill-white text-white" />
            <span>Promo Hari Ini • Diskon 15% Pakai QRIS</span>
          </div>
          <h2 className="text-xl sm:text-3xl font-extrabold tracking-tight leading-snug text-white">
            Nikmati Kopi Pilihan & Sajian Hangat Langsung ke Mejamu
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            Pesan mudah tanpa antre. Pilih varian, atur takaran gula, dan tulis catatan khusus
            untuk barista kami.
          </p>
        </div>

        {/* Kartu Info Wi-Fi & Rating Real-Time */}
        <div className="flex sm:flex-col gap-2.5 shrink-0">
          <div className="flex-1 bg-white/95 backdrop-blur-md border border-white/40 rounded-2xl p-3 flex items-center gap-3 shadow-xs">
            <div className="p-2.5 rounded-xl bg-sky-100 text-sky-600">
              <Wifi className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium">
                Free High-Speed WiFi
              </p>
              <p className="text-xs font-bold text-slate-800">
                {settings.wifiPassword || 'kopisenja2026'}
              </p>
            </div>
          </div>

          <div className="flex-1 bg-white/95 backdrop-blur-md border border-white/40 rounded-2xl p-3 flex items-center gap-3 shadow-xs">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-500">
              <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-400 text-amber-400" />
            </div>
            <div>
              <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium">
                Rating Pelanggan
              </p>
              <p className="text-xs font-bold text-slate-800 flex items-center gap-1">
                {cafeRatingSummary.averageRating} / 5.0{' '}
                <span className="text-[10px] font-medium text-slate-400">
                  ({cafeRatingSummary.totalReviews.toLocaleString('id-ID')})
                </span>
                <Sparkles className="w-3 h-3 text-violet-500" />
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tombol Panah Navigasi Kiri & Kanan (jika > 1 slide) */}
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

          {/* Indikator Titik (Dot Pagination) di Bawah */}
          <div className="absolute bottom-3 inset-x-0 z-20 flex items-center justify-center gap-1.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Pilih Slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}