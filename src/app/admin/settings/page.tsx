'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { useCafe, DEFAULT_SETTINGS, CafeSettings } from '@/context/CafeContext';
import {
  Store,
  UploadCloud,
  Coffee,
  Save,
  CheckCircle2,
  RotateCcw,
  KeyRound,
  Armchair,
  Sparkles,
  ImagePlus,
  Trash2,
  Wifi,
  ExternalLink,
  Images,
  X,
  Loader2,
} from 'lucide-react';

const MAX_BANNER_SLIDES = 5;

export default function AdminSettingsPage() {
  const { settings, updateSettings, isHydrated } = useCafe();
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  if (!isHydrated) {
    return (
      <div className="py-16 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
      </div>
    );
  }

  const formKey = `${settings.cafeName}-${settings.posTitle}-${settings.tableCount}-${settings.adminPin}-${settings.logoUrl.length}-${settings.heroBanners.length}`;

  return (
    <>
      {/* Floating Alert Toast di Bagian Atas Layar (Tidak Terpengaruh Form Reset) */}
      {toastMessage && (
        <div className="fixed top-5 inset-x-4 max-w-md mx-auto z-50 bg-emerald-600 text-white px-4 py-3.5 rounded-2xl shadow-xl border border-emerald-500 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span className="text-xs sm:text-sm font-extrabold">{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="p-1 rounded-lg hover:bg-emerald-700/80 text-white/90 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <SettingsForm
        key={formKey}
        initialSettings={settings}
        onSave={async (newSettings) => {
          await updateSettings(newSettings);
          showToast('Pengaturan kafe berhasil disimpan!');
        }}
        onReset={async () => {
          await updateSettings(DEFAULT_SETTINGS);
          showToast('Pengaturan dikembalikan ke bawaan awal!');
        }}
      />
    </>
  );
}

function SettingsForm({
  initialSettings,
  onSave,
  onReset,
}: {
  initialSettings: CafeSettings;
  onSave: (newSettings: CafeSettings) => Promise<void>;
  onReset: () => Promise<void>;
}) {
  const [cafeName, setCafeName] = useState(initialSettings.cafeName);
  const [posTitle, setPosTitle] = useState(initialSettings.posTitle);
  const [tagline, setTagline] = useState(initialSettings.tagline);
  const [logoUrl, setLogoUrl] = useState(initialSettings.logoUrl);
  const [heroBanners, setHeroBanners] = useState<string[]>(initialSettings.heroBanners || []);
  const [wifiPassword, setWifiPassword] = useState(
    initialSettings.wifiPassword || DEFAULT_SETTINGS.wifiPassword
  );
  const [tableCount, setTableCount] = useState(String(initialSettings.tableCount));
  const [adminPin, setAdminPin] = useState(initialSettings.adminPin);
  const [isSaving, setIsSaving] = useState(false);

  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const bannerInputRef = useRef<HTMLInputElement | null>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 256;
        const scale = img.width > MAX_SIZE ? MAX_SIZE / img.width : 1;
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setLogoUrl(canvas.toDataURL('image/png', 0.9));
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleMultiBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    const remainingSlots = MAX_BANNER_SLIDES - heroBanners.length;
    const selectedFiles = files.slice(0, remainingSlots);

    const compressFile = (file: File): Promise<string> =>
      new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = new window.Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 1100;
            const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);

            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              resolve(canvas.toDataURL('image/jpeg', 0.8));
            } else {
              resolve('');
            }
          };
          img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
      });

    const compressedImages = (await Promise.all(selectedFiles.map(compressFile))).filter(Boolean);
    setHeroBanners((prev) => [...prev, ...compressedImages].slice(0, MAX_BANNER_SLIDES));
    e.target.value = '';
  };

  const handleRemoveSlide = (indexToRemove: number) => {
    setHeroBanners((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const parsedTables = Math.max(1, Math.min(100, Number(tableCount) || 15));

      await onSave({
        cafeName: cafeName.trim() || DEFAULT_SETTINGS.cafeName,
        posTitle: posTitle.trim() || DEFAULT_SETTINGS.posTitle,
        tagline: tagline.trim() || DEFAULT_SETTINGS.tagline,
        logoUrl,
        heroBanners,
        wifiPassword: wifiPassword.trim() || DEFAULT_SETTINGS.wifiPassword,
        tableCount: parsedTables,
        adminPin: adminPin.trim() || '1234',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefault = async () => {
    const ok = window.confirm('Kembalikan pengaturan identitas aplikasi ke bawaan awal?');
    if (!ok) return;
    setIsSaving(true);
    try {
      await onReset();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Live Preview Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <Link
          href="/?preview=admin"
          target="_blank"
          className="group bg-white rounded-3xl border border-slate-200/80 hover:border-emerald-400 p-4 sm:p-5 flex items-center justify-between gap-3.5 shadow-2xs transition"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt="Logo Pelanggan"
                className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Coffee className="w-6 h-6" />
              </div>
            )}
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                Preview Halaman Pelanggan
              </span>
              <h3 className="font-extrabold text-slate-900 text-sm sm:text-base truncate mt-1">
                {cafeName || 'Nama Kafe'}
              </h3>
              <p className="text-xs text-slate-500 truncate">{tagline || 'Tagline kafe'}</p>
            </div>
          </div>

          <span className="w-9 h-9 rounded-xl bg-emerald-50 group-hover:bg-emerald-600 text-emerald-600 group-hover:text-white flex items-center justify-center shrink-0 transition">
            <ExternalLink className="w-4 h-4" />
          </span>
        </Link>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 flex items-center gap-3.5 shadow-2xs">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt="Logo POS"
              className="w-12 h-12 rounded-2xl object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
              <Store className="w-6 h-6" />
            </div>
          )}
          <div className="min-w-0">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
              Preview Panel Admin / POS
            </span>
            <div className="flex items-center gap-1 mt-1">
              <h3 className="font-extrabold text-slate-900 text-sm sm:text-base truncate">
                {posTitle || 'Nama Sistem POS'}
              </h3>
              <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
            </div>
            <p className="text-xs text-slate-500 truncate">
              {tableCount || 15} Meja •{' '}
              {heroBanners.length > 0 ? `${heroBanners.length} Slide Banner` : '3 Slide Default'} •
              PIN: {adminPin || '1234'}
            </p>
          </div>
        </div>
      </div>

      {/* Form Pengaturan White-Label */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-6"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kolom Kiri: Upload Logo & Multi-Slide Banner */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <ImagePlus className="w-4 h-4 text-emerald-600" /> Logo Kafe / Brand (Ikon Web)
              </label>

              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />

              <div
                onClick={() => logoInputRef.current?.click()}
                className="cursor-pointer rounded-3xl border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/40 p-4 flex flex-col items-center justify-center text-center transition h-36 relative overflow-hidden"
              >
                {logoUrl ? (
                  <div className="space-y-2 flex flex-col items-center">
                    <img
                      src={logoUrl}
                      alt="Logo Kafe"
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-xs"
                    />
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                      <UploadCloud className="w-3.5 h-3.5" /> Ganti Logo
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-extrabold text-slate-800">Upload Logo Kafe</p>
                    <p className="text-[11px] text-slate-400">Rasio 1:1 (PNG / JPG)</p>
                  </div>
                )}
              </div>

              {logoUrl && (
                <button
                  type="button"
                  onClick={() => setLogoUrl('')}
                  className="w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus Logo
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                  <Images className="w-4 h-4 text-sky-600" /> Foto Slide Banner Promo
                </label>
                <span className="text-[11px] font-extrabold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                  {heroBanners.length} / {MAX_BANNER_SLIDES} Slide
                </span>
              </div>

              <input
                ref={bannerInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleMultiBannerUpload}
                className="hidden"
              />

              {heroBanners.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {heroBanners.map((slideSrc, idx) => (
                    <div
                      key={idx}
                      className="relative group rounded-2xl overflow-hidden border border-slate-200 aspect-video bg-slate-100"
                    >
                      <img
                        src={slideSrc}
                        alt={`Slide ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 left-1.5 px-1.5 py-0.5 rounded-md bg-slate-950/75 text-white text-[9px] font-extrabold">
                        Slide {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlide(idx)}
                        aria-label={`Hapus Slide ${idx + 1}`}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow-xs transition cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {heroBanners.length < MAX_BANNER_SLIDES && (
                <div
                  onClick={() => bannerInputRef.current?.click()}
                  className="cursor-pointer rounded-3xl border-2 border-dashed border-slate-300 hover:border-sky-500 bg-slate-50 hover:bg-sky-50/40 p-4 flex flex-col items-center justify-center text-center transition h-32"
                >
                  <div className="w-9 h-9 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mb-1.5">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-extrabold text-slate-800">
                    {heroBanners.length === 0
                      ? 'Upload Foto Slide Banner (Bisa Banyak)'
                      : 'Tambah Foto Slide Lagi'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Pilih 1–{MAX_BANNER_SLIDES - heroBanners.length} foto landscape sekaligus
                  </p>
                </div>
              )}

              {heroBanners.length > 0 && (
                <button
                  type="button"
                  onClick={() => setHeroBanners([])}
                  className="w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus Semua Slide (Pakai 3 Slide Default)
                </button>
              )}
            </div>
          </div>

          {/* Kolom Kanan: Identitas Teks & Konfigurasi Operasional */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
            <div>
              <label className="text-xs font-extrabold text-slate-700">
                Nama Kafe (Tampil di Pelanggan)
              </label>
              <input
                type="text"
                required
                value={cafeName}
                onChange={(e) => setCafeName(e.target.value)}
                placeholder="Contoh: Kopi Nusantara Roastery"
                className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold text-slate-700">
                Nama Sistem POS (Tampil di Admin)
              </label>
              <input
                type="text"
                required
                value={posTitle}
                onChange={(e) => setPosTitle(e.target.value)}
                placeholder="Contoh: Nusantara POS"
                className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-extrabold text-slate-700">
                Tagline / Alamat Singkat Kafe
              </label>
              <input
                type="text"
                required
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Contoh: Artisan Coffee & Eatery • Jl. Sudirman No. 12"
                className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <Wifi className="w-3.5 h-3.5 text-sky-600" /> Password WiFi Pelanggan
              </label>
              <input
                type="text"
                required
                value={wifiPassword}
                onChange={(e) => setWifiPassword(e.target.value)}
                placeholder="Contoh: kopisenja2026"
                className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-mono font-bold focus:outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <Armchair className="w-3.5 h-3.5 text-emerald-600" /> Jumlah Nomor Meja
              </label>
              <input
                type="number"
                required
                min={1}
                max={100}
                value={tableCount}
                onChange={(e) => setTableCount(e.target.value)}
                className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold focus:outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-500" /> PIN Login Kasir
              </label>
              <input
                type="text"
                required
                maxLength={8}
                value={adminPin}
                onChange={(e) => setAdminPin(e.target.value)}
                placeholder="1234"
                className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-mono font-bold focus:outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Footer Tombol Simpan */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleResetDefault}
            className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 text-xs font-extrabold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Bawaan</span>
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="ml-auto px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-70 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 active:scale-95 transition shadow-xs cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Simpan Pengaturan</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}