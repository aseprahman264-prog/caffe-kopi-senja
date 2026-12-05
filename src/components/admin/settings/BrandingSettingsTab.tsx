'use client';

import React, { useRef } from 'react';
import {
  UploadCloud,
  ImagePlus,
  Trash2,
  Wifi,
  Images,
  X,
} from 'lucide-react';

const MAX_BANNER_SLIDES = 5;

interface BrandingSettingsTabProps {
  cafeName: string;
  setCafeName: (v: string) => void;
  posTitle: string;
  setPosTitle: (v: string) => void;
  tagline: string;
  setTagline: (v: string) => void;
  wifiPassword: string;
  setWifiPassword: (v: string) => void;
  logoUrl: string;
  setLogoUrl: (v: string) => void;
  heroBanners: string[];
  setHeroBanners: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function BrandingSettingsTab({
  cafeName,
  setCafeName,
  posTitle,
  setPosTitle,
  tagline,
  setTagline,
  wifiPassword,
  setWifiPassword,
  logoUrl,
  setLogoUrl,
  heroBanners,
  setHeroBanners,
}: BrandingSettingsTabProps) {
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Kolom Kiri: Upload Logo & Banner */}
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
            className="cursor-pointer rounded-3xl border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/40 p-4 flex flex-col items-center justify-center text-center transition h-36"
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
              className="w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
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
                    onClick={() =>
                      setHeroBanners((prev) => prev.filter((_, i) => i !== idx))
                    }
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
                  ? 'Upload Foto Slide Banner'
                  : 'Tambah Foto Slide Lagi'}
              </p>
              <p className="text-[11px] text-slate-400">
                Pilih 1–{MAX_BANNER_SLIDES - heroBanners.length} foto landscape
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Kolom Kanan: Identitas Teks & WiFi */}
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
      </div>
    </div>
  );
}