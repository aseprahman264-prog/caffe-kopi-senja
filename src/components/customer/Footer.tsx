'use client';

import React from 'react';
import { useCafe } from '@/context/CafeContext';
import {
  MapPin,
  Clock,
  Phone,
  AtSign,
  Wifi,
  ShieldCheck,
  Utensils,
  Coffee,
} from 'lucide-react';

const FALLBACK_CAFE_PROFILE = {
  address: 'Jl. Raya Cihamerang No. 88, Kec. Kabandungan, Kab. Sukabumi, Jawa Barat 43368',
  whatsapp: '0812-3456-7890',
  instagram: '@caffealamsunda',
  facilities: [
    'Free High-Speed Wi-Fi',
    'Musholla & Toilet Bersih',
    'Area Indoor & Outdoor',
    'Parkir Luas',
  ],
};

export default function Footer() {
  const { settings, storeStatusInfo } = useCafe();

  const cafeAddress = settings.address?.trim() || FALLBACK_CAFE_PROFILE.address;
  const cafePhone = settings.whatsapp?.trim() || FALLBACK_CAFE_PROFILE.whatsapp;
  const cafeInstagram = settings.instagram?.trim() || FALLBACK_CAFE_PROFILE.instagram;
  const cafeFacilities =
    settings.facilities && settings.facilities.length > 0
      ? settings.facilities
      : FALLBACK_CAFE_PROFILE.facilities;

  return (
    <footer className="mt-6 border-t border-slate-200/80 bg-white text-slate-700">
      <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
        {/* 1. Header Profil Kafe */}
        <div className="flex items-start gap-3">
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.cafeName}
              className="w-11 h-11 rounded-2xl object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <Coffee className="w-5 h-5" />
            </div>
          )}

          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="text-sm font-bold text-slate-900">{settings.cafeName}</h2>
              <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-semibold">
                Official
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">{settings.tagline}</p>
          </div>
        </div>

        {/* 2. Informasi Alamat, Jam Buka & Kontak (Dari Pengaturan Admin) */}
        <div className="rounded-2xl bg-slate-50/90 border border-slate-200/70 p-3.5 space-y-3 text-xs">
          {/* Alamat */}
          <div className="flex items-start gap-2.5">
            <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-semibold text-slate-800">Alamat Lokasi</p>
              <p className="text-slate-600 leading-relaxed">{cafeAddress}</p>
            </div>
          </div>

          {/* Jam Operasional */}
          <div className="flex items-start gap-2.5 pt-2.5 border-t border-slate-200/60">
            <Clock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-slate-800">Jam Operasional</p>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                    storeStatusInfo.isOpen
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {storeStatusInfo.isOpen ? 'Sedang Buka' : 'Tutup'}
                </span>
              </div>
              <p className="text-slate-600">
                Setiap Hari • {storeStatusInfo.scheduleLabel || '10:00 – 22:00 WIB'}
              </p>
            </div>
          </div>

          {/* Kontak & Sosial Media */}
          <div className="grid grid-cols-2 gap-2.5 pt-2.5 border-t border-slate-200/60">
            <div className="flex items-center gap-2 min-w-0">
              <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400">WhatsApp Layanan</p>
                <p className="font-medium text-slate-800 truncate">{cafePhone}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 min-w-0">
              <AtSign className="w-3.5 h-3.5 text-rose-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400">Instagram</p>
                <p className="font-medium text-slate-800 truncate">{cafeInstagram}</p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Fasilitas & Jaminan Layanan */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold text-slate-800 flex items-center gap-1.5">
            <Wifi className="w-3.5 h-3.5 text-emerald-600" />
            <span>Fasilitas & Layanan Kafe</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {cafeFacilities.map((fac) => (
              <span
                key={fac}
                className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-medium"
              >
                {fac}
              </span>
            ))}
          </div>
        </div>

        {/* 4. Baris Jaminan & Copyright */}
        <div className="pt-4 border-t border-slate-100 space-y-2 text-center">
          <div className="flex items-center justify-center gap-3 text-[11px] text-slate-500 flex-wrap">
            <span className="inline-flex items-center gap-1">
              <Utensils className="w-3 h-3 text-emerald-600" />
              <span>100% Bahan Segar & Halal</span>
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-600" />
              <span>Pesan Langsung dari Meja</span>
            </span>
          </div>

          <p className="text-[11px] text-slate-400">
            &copy; {new Date().getFullYear()} {settings.cafeName}. Seluruh hak cipta dilindungi.
          </p>
        </div>
      </div>
    </footer>
  );
}