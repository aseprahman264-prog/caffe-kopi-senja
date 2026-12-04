'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { MenuItem } from '@/types/cafe';
import { Star, Clock, Plus, Flame, Award, Sparkles } from 'lucide-react';

interface MenuCardProps {
  item: MenuItem;
}

export default function MenuCard({ item }: MenuCardProps) {
  const router = useRouter();

  const badgeStyle = {
    'Best Seller': { bg: 'bg-amber-500', icon: Flame },
    'Chef Pick': { bg: 'bg-rose-500', icon: Award },
    New: { bg: 'bg-emerald-600', icon: Sparkles },
  };

  const handleOpenDetail = () => {
    if (!item.available) return;
    router.push(`/menu/${item.id}`);
  };

  return (
    <div
      onClick={handleOpenDetail}
      className={`group bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 overflow-hidden flex flex-col justify-between transition-all duration-200 ${
        !item.available
          ? 'opacity-60 grayscale cursor-not-allowed'
          : 'cursor-pointer hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-400'
      }`}
    >
      <div>
        {/* Foto Menu */}
        <div className="relative h-28 sm:h-44 bg-slate-100 overflow-hidden">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />

          {/* Badge Atas Kiri */}
          {item.badge && (
            <div
              className={`absolute top-2 left-2 ${badgeStyle[item.badge].bg} text-white text-[9px] sm:text-[11px] font-bold px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full flex items-center gap-1`}
            >
              {React.createElement(badgeStyle[item.badge].icon, {
                className: 'w-2.5 h-2.5 sm:w-3 sm:h-3 fill-white',
              })}
              <span>{item.badge}</span>
            </div>
          )}

          {!item.available && (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
              <span className="px-3 py-1 rounded-full bg-rose-600 text-white font-extrabold text-[10px] sm:text-xs">
                STOK HABIS
              </span>
            </div>
          )}
        </div>

        {/* Rating Asli, Waktu, Nama & Deskripsi */}
        <div className="p-2.5 sm:p-4">
          <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs mb-1">
            {item.reviewsCount > 0 ? (
              <span className="inline-flex items-center gap-1 font-bold text-slate-700">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                {item.rating.toFixed(1)}
                <span className="text-slate-400 font-normal">({item.reviewsCount})</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-bold text-slate-400">
                <Star className="w-3 h-3 text-amber-400" />
                Baru
              </span>
            )}

            <span className="inline-flex items-center gap-1 text-slate-400 font-medium">
              <Clock className="w-3 h-3 text-sky-500" />
              {item.prepTime}
            </span>
          </div>

          <h3 className="font-bold text-slate-900 text-xs sm:text-base leading-snug line-clamp-1 group-hover:text-emerald-700 transition-colors">
            {item.name}
          </h3>
          <p className="text-[10px] sm:text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        </div>
      </div>

      {/* Harga & Tombol Hijau */}
      <div className="px-2.5 pb-2.5 sm:px-4 sm:pb-4 pt-0.5 flex items-center justify-between gap-1.5">
        <p className="font-extrabold text-xs sm:text-base text-slate-900">
          Rp {item.price.toLocaleString('id-ID')}
        </p>

        <button
          disabled={!item.available}
          onClick={(e) => {
            e.stopPropagation();
            handleOpenDetail();
          }}
          aria-label={`Pesan ${item.name}`}
          className="w-7 h-7 sm:w-auto sm:h-auto sm:px-3.5 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1 active:scale-95 disabled:bg-slate-200 transition shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Pesan</span>
        </button>
      </div>
    </div>
  );
}