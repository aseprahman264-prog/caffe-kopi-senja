'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Coffee,
  ShieldCheck,
  Lock,
  UserCheck,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  Store,
  KeyRound,
  Loader2,
} from 'lucide-react';

interface AdminLoginProps {
  onSuccess: (staffName: string) => void;
}

export default function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [username, setUsername] = useState('kasir');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Kredensial default kasir/admin kafe
  const VALID_CREDENTIALS: Record<string, { pin: string; displayName: string }> = {
    kasir: { pin: '1234', displayName: 'Kasir Utama (Shift Pagi)' },
    admin: { pin: '2026', displayName: 'Manager Kafe' },
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setError('');
    setIsLoading(true);

    // Tampilkan spinner di tengah layar sebelum masuk ke dashboard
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

  return (
    <div className="min-h-screen bg-slate-50/80 flex flex-col justify-between relative">
      {/* FULL-SCREEN OVERLAY SPINNER DI TENGAH LAYAR */}
      {isLoading && (
        <div className="fixed inset-0 z-50 bg-white/90 backdrop-blur-xs flex flex-col items-center justify-center p-4">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-7 shadow-lg flex flex-col items-center text-center space-y-3.5 max-w-xs w-full">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                Memverifikasi Akun Kasir
              </h2>
              <p className="text-xs text-slate-400">
                Mohon tunggu sebentar, menyiapkan dashboard...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header Bersih */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-sm sm:text-base text-slate-900 block leading-none">
                Kopi Senja & Ruang
              </span>
              <span className="text-[11px] text-slate-400 font-medium">Point of Sale & Kitchen System</span>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 px-3.5 py-2 rounded-xl hover:bg-slate-50 transition"
          >
            <Store className="w-3.5 h-3.5 text-sky-600" />
            <span>Halaman Pelanggan</span>
          </Link>
        </div>
      </header>

      {/* Card Login Kasir */}
      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Akses Terbatas Staf</span>
              </div>
              <h1 className="text-xl font-extrabold text-slate-900">Login Kasir & Dapur</h1>
              <p className="text-xs text-slate-400">Masukkan kredensial petugas untuk mengelola pesanan</p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
              <Lock className="w-6 h-6" />
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Input Username */}
            <div>
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-sky-600" /> ID Petugas / Username
              </label>
              <input
                type="text"
                required
                disabled={isLoading}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username (misal: kasir)"
                className="w-full mt-1.5 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white disabled:opacity-60 transition"
              />
            </div>

            {/* Input PIN */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-amber-600" /> PIN Akses Kasir
                </label>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={fillDemoAccount}
                  className="text-[11px] font-bold text-emerald-600 hover:underline disabled:opacity-50"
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
                  className="w-full pl-4 pr-11 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold tracking-widest text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white disabled:opacity-60 transition"
                />
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => setShowPin(!showPin)}
                  aria-label="Lihat atau sembunyikan PIN"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 active:scale-95 transition shadow-xs mt-2 cursor-pointer"
            >
              <span>Masuk ke Dashboard Kasir</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 text-center text-[11px] text-slate-400">
            Default Login: <strong className="text-slate-600">kasir</strong> • PIN:{' '}
            <strong className="text-slate-600">1234</strong>
          </div>
        </div>
      </main>

      <footer className="py-3.5 text-center text-[11px] text-slate-400">
        © 2026 Kopi Senja & Ruang • Internal POS System
      </footer>
    </div>
  );
}