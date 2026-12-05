'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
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
  ShieldCheck,
  Lock,
  UserCheck,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  Store,
  KeyRound,
} from 'lucide-react';

interface AdminLoginProps {
  onSuccess: (staffName: string) => void;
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
  emerald: 'from-[#0D6E33] to-[#1E8E3E] text-white',
  sky: 'from-sky-500 to-blue-600 text-white',
  rose: 'from-rose-500 to-pink-600 text-white',
  violet: 'from-violet-500 to-purple-600 text-white',
  teal: 'from-teal-500 to-cyan-600 text-white',
};

export default function AdminLogin({ onSuccess }: AdminLoginProps) {
  const { settings } = useCafe();
  const [username, setUsername] = useState('kasir');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [iconIdx, setIconIdx] = useState(0);

  const VALID_CREDENTIALS: Record<string, { pin: string; displayName: string }> = {
    kasir: { pin: '1234', displayName: 'Kasir Utama (Shift Pagi)' },
    admin: { pin: '2026', displayName: 'Manager Kafe' },
  };

  // Susun slide logo & ikon kategori untuk Spinner Orbit (sama seperti AdminActionFeedback)
  const activeCategories =
    settings?.categories && settings.categories.length > 0
      ? settings.categories
      : DEFAULT_CATEGORIES;

  const slides: Array<
    | { kind: 'logo'; url: string }
    | {
        kind: 'cat';
        iconName: CategoryConfig['iconName'];
        colorTheme: CategoryConfig['colorTheme'];
      }
  > = [];

  if (settings?.logoUrl) {
    slides.push({ kind: 'logo', url: settings.logoUrl });
  }
  activeCategories.forEach((c) => {
    slides.push({ kind: 'cat', iconName: c.iconName, colorTheme: c.colorTheme });
  });

  const slidesCount = Math.max(1, slides.length);

  useEffect(() => {
    if (!isLoading) return;
    const iconTimer = setInterval(() => {
      setIconIdx((prev) => (prev + 1) % slidesCount);
    }, 170);
    return () => clearInterval(iconTimer);
  }, [isLoading, slidesCount]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setError('');
    setIconIdx(0);
    setIsLoading(true);

    setTimeout(() => {
      const userKey = username.trim().toLowerCase();
      const found = VALID_CREDENTIALS[userKey];

      if (!found || found.pin !== pin.trim()) {
        setIsLoading(false);
        setError('Username atau PIN Kasir salah. Coba gunakan kasir / 1234.');
        return;
      }

      onSuccess(found.displayName);
    }, 1000);
  };

  const fillDemoAccount = () => {
    if (isLoading) return;
    setUsername('kasir');
    setPin('1234');
    setError('');
  };

  const currentSlide = slides[iconIdx % slidesCount] || slides[0];

  return (
    <div className="min-h-screen bg-[#F4F7F4] flex flex-col justify-between relative overflow-hidden">
      {/* FULL-SCREEN OVERLAY SPINNER ORBIT (SAMA DENGAN ADMIN ACTION FEEDBACK) */}
      {isLoading && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl px-7 py-6 max-w-xs w-full flex flex-col items-center text-center animate-in zoom-in-95 duration-150">
            <div className="relative w-20 h-20 flex items-center justify-center mb-4">
              <div className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-300 animate-[spin_7s_linear_infinite]" />
              <div className="absolute inset-1 rounded-full border-2 border-transparent border-t-[#0D6E33] border-r-amber-500 animate-spin" />

              <div className="relative w-14 h-14 rounded-2xl bg-white shadow-sm border border-slate-100 flex items-center justify-center overflow-hidden p-1">
                {currentSlide?.kind === 'logo' ? (
                  <img
                    src={currentSlide.url}
                    alt={settings?.posTitle || 'Logo'}
                    className="w-full h-full object-cover rounded-xl"
                  />
                ) : currentSlide?.kind === 'cat' ? (
                  (() => {
                    const CatIcon = ICON_MAP[currentSlide.iconName] || Coffee;
                    const grad = COLOR_MAP[currentSlide.colorTheme] || COLOR_MAP.emerald;
                    return (
                      <div
                        className={`w-full h-full rounded-xl bg-gradient-to-br ${grad} flex items-center justify-center`}
                      >
                        <CatIcon className="w-6 h-6" />
                      </div>
                    );
                  })()
                ) : null}
              </div>
            </div>

            <p className="text-sm font-semibold text-slate-900">
              Memverifikasi Akun Kasir...
            </p>
            <p className="text-[11px] font-normal text-slate-400 mt-1">
              Mohon tunggu sebentar, menyiapkan dashboard
            </p>
          </div>
        </div>
      )}

      {/* Header Identitas Caffe Alam Sunda */}
      <header className="bg-gradient-to-r from-[#074E22] via-[#0D6E33] to-[#13803D] text-white shadow-xs relative z-10">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {settings?.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.cafeName || 'Logo'}
                className="w-10 h-10 rounded-2xl object-cover border border-white/25 shadow-2xs"
              />
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 text-white flex items-center justify-center">
                <Coffee className="w-5 h-5" />
              </div>
            )}
            <div>
              <span className="font-semibold text-sm sm:text-base text-white block leading-none">
                {settings?.cafeName || 'Caffe Alam Sunda'}
              </span>
              <span className="text-[11px] text-emerald-100/85 font-normal">
                Point of Sale & Kitchen System
              </span>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-white bg-white/15 hover:bg-white/25 border border-white/20 px-4 py-2 rounded-full transition"
          >
            <Store className="w-3.5 h-3.5 text-amber-300" />
            <span>Halaman Pelanggan</span>
          </Link>
        </div>
      </header>

      {/* Card Login Kasir */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 relative z-10">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-[11px] font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-[#0D6E33]" />
                <span>Akses Terbatas Staf</span>
              </div>
              <h1 className="text-xl font-semibold text-slate-900">Login Kasir & Dapur</h1>
              <p className="text-xs font-normal text-slate-400">
                Masukkan kredensial petugas untuk mengelola pesanan
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Input Username */}
            <div>
              <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-sky-600" /> ID Petugas / Username
              </label>
              <input
                type="text"
                required
                disabled={isLoading}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username (misal: kasir)"
                className="w-full mt-1.5 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#1E8E3E] focus:bg-white disabled:opacity-60 transition"
              />
            </div>

            {/* Input PIN */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" /> PIN Akses Kasir
                </label>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={fillDemoAccount}
                  className="text-[11px] font-medium text-[#1E8E3E] hover:underline disabled:opacity-50 cursor-pointer"
                >
                  Isi PIN Demo (1234)
                </button>
              </div>

              <div className="relative mt-1.5">
                <input
                  type={showPin ? 'text' : 'password'}
                  required
                  disabled={isLoading}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  className="w-full pl-4 pr-11 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold tracking-widest text-slate-900 focus:outline-none focus:border-[#1E8E3E] focus:bg-white disabled:opacity-60 transition"
                />
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => setShowPin(!showPin)}
                  aria-label="Lihat atau sembunyikan PIN"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-full bg-[#1E8E3E] hover:bg-[#167330] text-white font-medium text-sm flex items-center justify-center gap-2 active:scale-95 transition shadow-2xs mt-2 cursor-pointer"
            >
              <span>Masuk ke Dashboard Kasir</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 text-center text-[11px] text-slate-400">
            Default Login: <span className="font-semibold text-slate-600">kasir</span> • PIN:{' '}
            <span className="font-semibold text-slate-600">1234</span>
          </div>
        </div>
      </main>

      <footer className="py-3.5 text-center text-[11px] text-slate-400 relative z-10">
        © 2026 {settings?.cafeName || 'Caffe Alam Sunda'} • Internal POS System
      </footer>
    </div>
  );
}