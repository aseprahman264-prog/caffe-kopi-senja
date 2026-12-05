'use client';

import React, { useRef, useState } from 'react';
import {
  UploadCloud,
  ImagePlus,
  Trash2,
  Wifi,
  Images,
  X,
  Type,
  Eye,
  EyeOff,
  MapPin,
  Phone,
  AtSign,
  Plus,
  Coffee,
  Store,
  Quote,
  CheckSquare,
  Trees,
  Car,
  Sofa,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

const MAX_BANNER_SLIDES = 5;

function getFacilityIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes('wifi') || lower.includes('wi-fi') || lower.includes('internet')) {
    return <Wifi className="w-3.5 h-3.5 text-sky-600 shrink-0" />;
  }
  if (lower.includes('musholla') || lower.includes('toilet') || lower.includes('bersih')) {
    return <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />;
  }
  if (lower.includes('indoor') || lower.includes('outdoor') || lower.includes('taman')) {
    return <Trees className="w-3.5 h-3.5 text-teal-600 shrink-0" />;
  }
  if (lower.includes('parkir') || lower.includes('mobil') || lower.includes('motor')) {
    return <Car className="w-3.5 h-3.5 text-violet-600 shrink-0" />;
  }
  if (lower.includes('nyaman') || lower.includes('sofa') || lower.includes('ruang')) {
    return <Sofa className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
  }
  return <CheckCircle2 className="w-3.5 h-3.5 text-[#0D6E33] shrink-0" />;
}

interface BrandingSettingsTabProps {
  cafeName: string;
  setCafeName: (v: string) => void;
  posTitle: string;
  setPosTitle: (v: string) => void;
  tagline: string;
  setTagline: (v: string) => void;
  address: string;
  setAddress: (v: string) => void;
  whatsapp: string;
  setWhatsapp: (v: string) => void;
  instagram: string;
  setInstagram: (v: string) => void;
  facilities: string[];
  setFacilities: React.Dispatch<React.SetStateAction<string[]>>;
  wifiPassword: string;
  setWifiPassword: (v: string) => void;
  logoUrl: string;
  setLogoUrl: (v: string) => void;
  heroBanners: string[];
  setHeroBanners: React.Dispatch<React.SetStateAction<string[]>>;
  showHeroText: boolean;
  setShowHeroText: (v: boolean) => void;
  heroBadge: string;
  setHeroBadge: (v: string) => void;
  heroTitle: string;
  setHeroTitle: (v: string) => void;
  heroSubtitle: string;
  setHeroSubtitle: (v: string) => void;
}

export default function BrandingSettingsTab({
  cafeName,
  setCafeName,
  posTitle,
  setPosTitle,
  tagline,
  setTagline,
  address,
  setAddress,
  whatsapp,
  setWhatsapp,
  instagram,
  setInstagram,
  facilities,
  setFacilities,
  wifiPassword,
  setWifiPassword,
  logoUrl,
  setLogoUrl,
  heroBanners,
  setHeroBanners,
  showHeroText,
  setShowHeroText,
  heroBadge,
  setHeroBadge,
  heroTitle,
  setHeroTitle,
  heroSubtitle,
  setHeroSubtitle,
}: BrandingSettingsTabProps) {
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const [newFacility, setNewFacility] = useState('');

  const handleAddFacility = () => {
    const trimmed = newFacility.trim();
    if (!trimmed) return;
    if (!facilities.some((f) => f.toLowerCase() === trimmed.toLowerCase())) {
      setFacilities((prev) => [...prev, trimmed]);
    }
    setNewFacility('');
  };

  const handleRemoveFacility = (itemToRemove: string) => {
    setFacilities((prev) => prev.filter((f) => f !== itemToRemove));
  };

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
          <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
            <ImagePlus className="w-4 h-4 text-[#0D6E33]" />
            <span>Logo Kafe / Brand (Ikon Web)</span>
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
            className="cursor-pointer rounded-3xl border-2 border-dashed border-slate-300 hover:border-[#1E8E3E] bg-slate-50/80 hover:bg-emerald-50/40 p-4 flex flex-col items-center justify-center text-center transition h-36"
          >
            {logoUrl ? (
              <div className="space-y-2 flex flex-col items-center">
                <img
                  src={logoUrl}
                  alt="Logo Kafe"
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-2xs"
                />
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-3.5 py-1 rounded-full border border-emerald-200/80">
                  <UploadCloud className="w-3.5 h-3.5" /> Ganti Logo
                </span>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-[#0D6E33] flex items-center justify-center mx-auto">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-slate-800">Upload Logo Kafe</p>
                <p className="text-[11px] font-normal text-slate-400">Rasio 1:1 (PNG / JPG)</p>
              </div>
            )}
          </div>

          {logoUrl && (
            <button
              type="button"
              onClick={() => setLogoUrl('')}
              className="w-full py-2 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200/70 text-rose-600 text-xs font-medium inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Hapus Logo
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
              <Images className="w-4 h-4 text-sky-600" />
              <span>Foto Slide Banner Promo</span>
            </label>
            <span className="text-[11px] font-medium text-sky-700 bg-sky-50 border border-sky-200/70 px-2.5 py-0.5 rounded-full">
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
                  <span className="absolute bottom-1 left-1.5 px-2 py-0.5 rounded-full bg-slate-950/75 text-white text-[9px] font-medium">
                    Slide {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setHeroBanners((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow-2xs transition cursor-pointer"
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
              className="cursor-pointer rounded-3xl border-2 border-dashed border-slate-300 hover:border-sky-500 bg-slate-50/80 hover:bg-sky-50/40 p-4 flex flex-col items-center justify-center text-center transition h-32"
            >
              <div className="w-9 h-9 rounded-2xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center mb-1.5">
                <UploadCloud className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-slate-800">
                {heroBanners.length === 0
                  ? 'Upload Foto Slide Banner'
                  : 'Tambah Foto Slide Lagi'}
              </p>
              <p className="text-[11px] font-normal text-slate-400">
                Pilih 1–{MAX_BANNER_SLIDES - heroBanners.length} foto landscape
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Kolom Kanan: Identitas Teks, Alamat & Kontak, Fasilitas, WiFi & Pengaturan Teks Banner */}
      <div className="lg:col-span-7 space-y-5 content-start">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
              <Coffee className="w-3.5 h-3.5 text-[#0D6E33]" />
              <span>Nama Kafe (Tampil di Pelanggan)</span>
            </label>
            <input
              type="text"
              required
              value={cafeName}
              onChange={(e) => setCafeName(e.target.value)}
              placeholder="Contoh: Caffe Alam Sunda"
              className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-normal text-slate-800 focus:outline-none focus:border-[#1E8E3E] focus:bg-white transition"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-sky-600" />
              <span>Nama Sistem POS (Tampil di Admin)</span>
            </label>
            <input
              type="text"
              required
              value={posTitle}
              onChange={(e) => setPosTitle(e.target.value)}
              placeholder="Contoh: Alam Sunda POS"
              className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-normal text-slate-800 focus:outline-none focus:border-[#1E8E3E] focus:bg-white transition"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
              <Quote className="w-3.5 h-3.5 text-violet-600" />
              <span>Tagline Kafe</span>
            </label>
            <input
              type="text"
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Contoh: Specialty Coffee & Artisan Kitchen"
              className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-normal text-slate-800 focus:outline-none focus:border-[#1E8E3E] focus:bg-white transition"
            />
          </div>

          {/* Alamat Lengkap (Tampil di Footer Pelanggan) */}
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-rose-500" />
              <span>Alamat Lokasi Lengkap</span>
            </label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Contoh: Jl. Raya Cihamerang No. 88, Kec. Kabandungan, Kab. Sukabumi, Jawa Barat 43368"
              className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-normal text-slate-800 focus:outline-none focus:border-[#1E8E3E] focus:bg-white transition"
            />
          </div>

          {/* WhatsApp Layanan */}
          <div>
            <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#0D6E33]" />
              <span>WhatsApp Layanan</span>
            </label>
            <input
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="Contoh: 0812-3456-7890"
              className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-normal text-slate-800 focus:outline-none focus:border-[#1E8E3E] focus:bg-white transition"
            />
          </div>

          {/* Instagram */}
          <div>
            <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
              <AtSign className="w-3.5 h-3.5 text-rose-500" />
              <span>Akun Instagram</span>
            </label>
            <input
              type="text"
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              placeholder="Contoh: @caffealamsunda"
              className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-normal text-slate-800 focus:outline-none focus:border-[#1E8E3E] focus:bg-white transition"
            />
          </div>

          {/* Fasilitas & Layanan Kafe dengan Ikon Warna-Warni */}
          <div className="sm:col-span-2 p-4 rounded-3xl bg-slate-50/90 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-medium text-slate-800 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-teal-600" />
                <span>Fasilitas & Layanan Kafe</span>
              </label>
              <span className="text-[11px] font-normal text-slate-400">
                Tampil di info bawah halaman pelanggan
              </span>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newFacility}
                onChange={(e) => setNewFacility(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddFacility();
                  }
                }}
                placeholder="Tambah fasilitas (misal: Live Music, Stopkontak, Area Smoking)..."
                className="flex-1 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-normal text-slate-800 focus:outline-none focus:border-[#1E8E3E]"
              />
              <button
                type="button"
                onClick={handleAddFacility}
                className="px-4 py-2 rounded-full bg-[#1E8E3E] hover:bg-[#167330] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah
              </button>
            </div>

            {facilities.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {facilities.map((fac) => (
                  <span
                    key={fac}
                    className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-full bg-white border border-slate-200/90 text-xs font-medium text-slate-700 shadow-2xs"
                  >
                    {getFacilityIcon(fac)}
                    <span>{fac}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFacility(fac)}
                      title="Hapus fasilitas"
                      className="p-0.5 rounded-full hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-sky-600" />
              <span>Password WiFi Pelanggan</span>
            </label>
            <input
              type="text"
              required
              value={wifiPassword}
              onChange={(e) => setWifiPassword(e.target.value)}
              placeholder="Contoh: kopisenja2026"
              className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-mono font-medium text-slate-800 focus:outline-none focus:border-[#1E8E3E] focus:bg-white transition"
            />
          </div>
        </div>

        {/* Pengaturan Teks & Overlay Banner Promo */}
        <div className="p-4 sm:p-5 rounded-3xl bg-slate-50/90 border border-slate-200/80 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-[#0D6E33] flex items-center justify-center shrink-0">
                <Type className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs sm:text-sm font-semibold text-slate-800">
                  Teks & Efek Gelap di Banner
                </h4>
                <p className="text-[11px] font-normal text-slate-500">
                  Matikan jika foto banner sudah berisi desain tulisan sendiri
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHeroText(!showHeroText)}
              className={`px-3.5 py-2 rounded-full text-xs font-medium inline-flex items-center gap-1.5 border transition shrink-0 cursor-pointer ${
                showHeroText
                  ? 'bg-[#1E8E3E] border-[#1E8E3E] text-white shadow-2xs'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {showHeroText ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Pakai Teks</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Gambar Saja</span>
                </>
              )}
            </button>
          </div>

          {showHeroText ? (
            <div className="space-y-3 pt-1 border-t border-slate-200/70">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Label Promo Atas (Badge Promo)
                </label>
                <input
                  type="text"
                  value={heroBadge}
                  onChange={(e) => setHeroBadge(e.target.value)}
                  placeholder="Contoh: Promo Hari Ini • Diskon 15% Pakai QRIS"
                  className="w-full px-3.5 py-2 rounded-2xl bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1E8E3E]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Judul Utama Banner
                </label>
                <input
                  type="text"
                  value={heroTitle}
                  onChange={(e) => setHeroTitle(e.target.value)}
                  placeholder="Contoh: Nikmati Kopi Pilihan & Sajian Hangat Langsung ke Mejamu"
                  className="w-full px-3.5 py-2 rounded-2xl bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:border-[#1E8E3E]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Deskripsi Singkat Banner
                </label>
                <textarea
                  rows={2}
                  value={heroSubtitle}
                  onChange={(e) => setHeroSubtitle(e.target.value)}
                  placeholder="Contoh: Pesan mudah tanpa antre. Pilih varian, atur takaran gula..."
                  className="w-full px-3.5 py-2 rounded-2xl bg-white border border-slate-200 text-xs font-normal text-slate-700 focus:outline-none focus:border-[#1E8E3E]"
                />
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-sky-50/80 border border-sky-200/80 text-[11px] text-sky-900 font-normal">
              Mode <span className="font-semibold">Gambar Saja</span> aktif: foto banner tampil cerah penuh tanpa lapisan gelap maupun teks tambahan.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}