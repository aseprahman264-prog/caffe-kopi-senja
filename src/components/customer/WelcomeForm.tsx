'use client';

import React, { useState } from 'react';
import { useCafe } from '@/context/CafeContext';
import {
  Coffee,
  User,
  Hash,
  ArrowRight,
  Sparkles,
  Wifi,
  Clock,
  MapPin,
  Star,
  ShieldCheck,
  UtensilsCrossed,
  Award,
  Armchair,
  QrCode,
} from 'lucide-react';

interface WelcomeFormProps {
  initialTable?: string;
}

export default function WelcomeForm({ initialTable = '' }: WelcomeFormProps) {
  const { saveCustomerSession, settings } = useCafe();
  const [name, setName] = useState('');
  const [manualTable, setManualTable] = useState('');

  const isLockedByQr = Boolean(initialTable);
  const activeTable = isLockedByQr ? initialTable : manualTable;

  // Seluruh nomor meja sesuai pengaturan (1 sampai settings.tableCount)
  const totalTables = Math.max(1, Math.min(100, settings.tableCount || 15));
  const allTables = Array.from({ length: totalTables }, (_, i) =>
    String(i + 1).padStart(2, '0')
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !activeTable.trim()) return;
    saveCustomerSession({
      name: name.trim(),
      tableNumber: activeTable.trim().padStart(2, '0'),
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      {/* Top Navbar Bersih Khusus Pelanggan (Dinamis dari Settings) */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.cafeName}
                className="w-10 h-10 rounded-2xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Coffee className="w-5 h-5" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight">
                  {settings.cafeName}
                </span>
                <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400" />
              </div>
              <span className="text-[11px] text-slate-400 font-medium block">
                {settings.tagline}
              </span>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Kafe Buka</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-6 sm:py-10">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Kolom Kiri: Branding Kafe & Highlight Ikon */}
          <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200/70 text-amber-700 text-xs font-bold">
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>Self-Order Digital Tanpa Antre</span>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Selamat Datang di{' '}
                <span className="text-emerald-600">{settings.cafeName}</span>
              </h1>
              <p className="text-xs sm:text-base text-slate-500 leading-relaxed max-w-md mx-auto lg:mx-0">
                {isLockedByQr
                  ? `Nomor Meja #${initialTable} terdeteksi otomatis dari QR Code. Cukup masukkan namamu untuk mulai memesan.`
                  : 'Isi nama dan nomor mejamu di samping untuk menikmati racikan kopi pilihan, minuman segar, serta hidangan hangat langsung ke mejamu.'}
              </p>
            </div>

            {/* 3 Kartu Info Singkat */}
            <div className="hidden sm:grid grid-cols-3 gap-3 pt-1">
              <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 text-left space-y-2 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
                  <Wifi className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">High-Speed WiFi</p>
                  <p className="text-xs font-extrabold text-slate-800">
                    {settings.wifiPassword || 'Free Guest WiFi'}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 text-left space-y-2 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-500 flex items-center justify-center">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Rating Pelanggan</p>
                  <p className="text-xs font-extrabold text-slate-800">4.9 / 5.0 (1.2k)</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 text-left space-y-2 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-medium">Jam Operasional</p>
                  <p className="text-xs font-extrabold text-slate-800">08.00 – 23.00</p>
                </div>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-2.5 text-xs text-slate-500 pt-1">
              <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <span>Keranjang & data mejamu otomatis tersimpan di perangkat ini meskipun halaman di-refresh.</span>
            </div>
          </div>

          {/* Kolom Kanan: Card Formulir Check-In Meja */}
          <div className="lg:col-span-6">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-sm max-w-md mx-auto w-full space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Registrasi Meja</h2>
                  <p className="text-xs text-slate-400">
                    {isLockedByQr
                      ? 'Nomor meja terkunci otomatis sesuai QR meja'
                      : 'Lengkapi data di bawah sebelum memilih menu'}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
                  <UtensilsCrossed className="w-5 h-5" />
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Input Nama */}
                <div>
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-emerald-600" /> Nama Pemesan
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Budi Santoso"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full mt-1.5 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                  />
                </div>

                {/* Nomor Meja: Terkunci Otomatis jika Scan QR, atau Geser Menyamping Tanpa Batang Scroll */}
                {isLockedByQr ? (
                  <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <QrCode className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-emerald-700">Terdeteksi dari QR Meja</p>
                        <p className="text-sm font-extrabold text-slate-900">
                          Meja #{initialTable}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-lg bg-white text-emerald-700 border border-emerald-200">
                      Otomatis
                    </span>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <Hash className="w-3.5 h-3.5 text-sky-600" /> Nomor Meja (1 – {totalTables})
                      </label>
                      {manualTable && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                          <MapPin className="w-3 h-3 text-rose-500" />
                          Meja #{manualTable.padStart(2, '0')}
                        </span>
                      )}
                    </div>

                    <input
                      type="number"
                      min={1}
                      max={totalTables}
                      required
                      placeholder={`Ketik nomor meja (1–${totalTables}) atau geser pilihan`}
                      value={manualTable}
                      onChange={(e) => setManualTable(e.target.value)}
                      className="w-full mt-1.5 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                    />

                    {/* Pill Meja Menyamping (2 Baris Horizontal Swipe) tanpa Scrollbar */}
                    <div className="mt-2.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                      <div className="grid grid-rows-2 grid-flow-col gap-2 w-max py-0.5">
                        {allTables.map((num) => {
                          const isSelected = manualTable.padStart(2, '0') === num && manualTable !== '';
                          return (
                            <button
                              type="button"
                              key={num}
                              onClick={() => setManualTable(num)}
                              className={`px-3 py-2 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1.5 whitespace-nowrap transition active:scale-95 cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                                  : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50'
                              }`}
                            >
                              <Armchair
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isSelected ? 'text-white' : 'text-amber-500'
                                }`}
                              />
                              <span>Meja {num}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm flex items-center justify-center gap-2 active:scale-95 transition shadow-xs cursor-pointer"
                >
                  <span>Buka Daftar Menu</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Info WiFi ringkas khusus layar HP */}
              <div className="sm:hidden pt-3 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500">
                <Wifi className="w-3.5 h-3.5 text-sky-500" />
                <span>
                  WiFi: <strong className="text-slate-700">{settings.wifiPassword || 'Free Guest WiFi'}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Minimalis Dinamis dari Settings */}
      <footer className="py-3.5 text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5 px-4">
        <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
        <span className="truncate">
          {settings.cafeName} • {settings.tagline}
        </span>
      </footer>
    </div>
  );
}