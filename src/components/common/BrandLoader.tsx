'use client';

import React, { useState, useEffect, useSyncExternalStore } from 'react';
import { useCafe, DEFAULT_CATEGORIES } from '@/context/CafeContext';
import { CategoryConfig } from '@/types/cafe';
import {
  Coffee,
  CupSoda,
  Croissant,
  UtensilsCrossed,
  Cake,
  IceCream,
  Pizza,
  Sparkles,
} from 'lucide-react';

interface BrandLoaderProps {
  subtitle?: string;
}

interface CachedBrandSettings {
  logoUrl?: string;
  posTitle?: string;
  cafeName?: string;
  categories?: CategoryConfig[];
}

const ICON_MAP: Record<CategoryConfig['iconName'], React.ElementType> = {
  Coffee,
  CupSoda,
  Croissant,
  UtensilsCrossed,
  Cake,
  IceCream,
  Pizza,
  Sparkles,
};

const COLOR_MAP: Record<CategoryConfig['colorTheme'], string> = {
  amber: 'from-amber-500 to-orange-600 text-white',
  emerald: 'from-emerald-500 to-teal-600 text-white',
  sky: 'from-sky-500 to-blue-600 text-white',
  rose: 'from-rose-500 to-pink-600 text-white',
  violet: 'from-violet-500 to-purple-600 text-white',
  teal: 'from-teal-500 to-cyan-600 text-white',
};

type LoaderSlide =
  | { type: 'logo'; logoUrl: string; label: string }
  | {
      type: 'category';
      iconName: CategoryConfig['iconName'];
      colorTheme: CategoryConfig['colorTheme'];
      label: string;
    };

const subscribeStorage = (callback: () => void) => {
  window.addEventListener('storage', callback);
  window.addEventListener('cafe-settings-updated', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('cafe-settings-updated', callback);
  };
};

const getRawCachedSettings = () => {
  try {
    return localStorage.getItem('cafe_settings_v2');
  } catch {
    return null;
  }
};

const getServerSnapshot = () => null;

export default function BrandLoader({
  subtitle = 'Menyiapkan sistem kasir & katalog...',
}: BrandLoaderProps) {
  const { settings } = useCafe();
  const [activeIndex, setActiveIndex] = useState(0);

  const rawCached = useSyncExternalStore(
    subscribeStorage,
    getRawCachedSettings,
    getServerSnapshot
  );

  let cachedSettings: CachedBrandSettings | null = null;
  if (rawCached) {
    try {
      cachedSettings = JSON.parse(rawCached) as CachedBrandSettings;
    } catch {
      cachedSettings = null;
    }
  }

  const storeLogo = settings?.logoUrl || cachedSettings?.logoUrl || '';
  const storeName =
    settings?.posTitle ||
    settings?.cafeName ||
    cachedSettings?.posTitle ||
    cachedSettings?.cafeName ||
    'Sistem Kasir Kafe';

  const activeCategories =
    settings?.categories && settings.categories.length > 0
      ? settings.categories
      : cachedSettings?.categories && cachedSettings.categories.length > 0
      ? cachedSettings.categories
      : DEFAULT_CATEGORIES;

  const slides: LoaderSlide[] = [];
  if (storeLogo) {
    slides.push({ type: 'logo', logoUrl: storeLogo, label: storeName });
  }
  activeCategories.forEach((cat) => {
    slides.push({
      type: 'category',
      iconName: cat.iconName,
      colorTheme: cat.colorTheme,
      label: cat.label,
    });
  });

  const slidesCount = Math.max(1, slides.length);

  useEffect(() => {
    if (slidesCount <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slidesCount);
    }, 220);
    return () => clearInterval(timer);
  }, [slidesCount]);

  const currentSlide = slides[activeIndex % slidesCount] || slides[0];

  return (
    <div className="min-h-screen fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/40 backdrop-blur-[2px] px-6 overflow-hidden">
      {/* Ambient Glow Halus */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-emerald-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-amber-400/20 blur-3xl" />

      <div className="relative flex flex-col items-center text-center max-w-xs w-full">
        {/* Cincin Orbit + Ikon Bergantian Cepat */}
        <div className="relative w-24 h-24 flex items-center justify-center mb-5">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-300/80 animate-[spin_8s_linear_infinite]" />
          <div className="absolute inset-1.5 rounded-full border-2 border-transparent border-t-emerald-400 border-r-amber-400 animate-spin" />

          <div className="relative w-16 h-16 rounded-2xl bg-white shadow-md border border-slate-100 flex items-center justify-center overflow-hidden p-1.5">
            {currentSlide?.type === 'logo' ? (
              <img
                key={`brand-logo-${activeIndex}`}
                src={currentSlide.logoUrl}
                alt={storeName}
                className="w-full h-full object-cover rounded-xl animate-in fade-in zoom-in-75 duration-150"
              />
            ) : currentSlide?.type === 'category' ? (
              (() => {
                const IconComp = ICON_MAP[currentSlide.iconName] || Coffee;
                const gradientClass =
                  COLOR_MAP[currentSlide.colorTheme] || COLOR_MAP.emerald;
                return (
                  <div
                    key={`cat-${currentSlide.label}-${activeIndex}`}
                    className={`w-full h-full rounded-xl bg-gradient-to-br ${gradientClass} flex items-center justify-center animate-in fade-in zoom-in-75 duration-150`}
                  >
                    <IconComp className="w-7 h-7" />
                  </div>
                );
              })()
            ) : null}
          </div>
        </div>

        {/* Nama Kafe */}
        <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-white drop-shadow">
          {storeName}
        </h2>

        {/* Label Kategori Aktif + Subjudul */}
        <div className="mt-1.5 flex flex-col items-center gap-1">
          {currentSlide && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-950/75 border border-emerald-300/40 text-[11px] font-extrabold text-emerald-200">
              {currentSlide.label}
            </span>
          )}
          <p className="text-xs font-medium text-slate-200 drop-shadow">
            {subtitle}
          </p>
        </div>

        {/* Indikator Titik */}
        <div className="flex items-center gap-1.5 mt-4">
          {slides.map((_, idx) => (
            <span
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-150 ${
                idx === activeIndex % slidesCount
                  ? 'w-5 bg-emerald-400'
                  : 'w-1.5 bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}