'use client';

import React, { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { MenuItem } from '@/types/cafe';
import { useCafe } from '@/context/CafeContext';
import { Star, Plus } from 'lucide-react';

interface MenuCardProps {
  item: MenuItem;
}

export default function MenuCard({ item }: MenuCardProps) {
  const router = useRouter();
  const { orders } = useCafe();

  const soldCount = useMemo(() => {
    let total = 0;
    orders.forEach((order) => {
      order.items.forEach((ci) => {
        if (ci.menu.id === item.id) {
          total += ci.qty;
        }
      });
    });
    return Math.max(total, item.reviewsCount);
  }, [orders, item.id, item.reviewsCount]);

  const handleOpenDetail = () => {
    if (!item.available) return;
    router.push(`/menu/${item.id}`);
  };

  return (
    <div
      onClick={handleOpenDetail}
      className={`group bg-white rounded-xl border border-slate-200/80 overflow-hidden flex flex-col justify-between transition-all ${
        !item.available
          ? 'opacity-65 cursor-not-allowed'
          : 'cursor-pointer hover:border-emerald-400'
      }`}
    >
      <div>
        {/* Foto Produk Rasio 1:1 */}
        <div className="relative aspect-square bg-slate-100 overflow-hidden">
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />

          {/* Badge Pojok Kanan Atas Ala Referensi */}
          {item.badge && (
            <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9px] font-semibold">
              {item.badge}
            </span>
          )}

          {!item.available && (
            <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
              <span className="px-2.5 py-1 rounded-md bg-white text-slate-900 font-semibold text-[11px]">
                Stok Habis
              </span>
            </div>
          )}
        </div>

        {/* Info Nama, Harga & Pill Promo */}
        <div className="p-2.5 space-y-1">
          <h3 className="text-xs font-normal text-slate-800 leading-snug line-clamp-2 group-hover:text-emerald-700 transition-colors">
            <span className="inline-block px-1 py-0.2 mr-1 rounded bg-emerald-600 text-white text-[8px] font-semibold align-middle">
              Cafe
            </span>
            {item.name}
          </h3>

          <p className="text-sm font-bold text-slate-900">
            Rp{item.price.toLocaleString('id-ID')}
          </p>

          <div className="flex items-center gap-1 flex-wrap pt-0.5">
            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[9px] font-medium">
              Gratis Antar
            </span>
            <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 text-[9px] font-medium">
              {item.prepTime}
            </span>
          </div>
        </div>
      </div>

      {/* Rating, Ulasan, Terjual & Tombol + */}
      <div className="px-2.5 pb-2.5 pt-0.5 flex items-center justify-between gap-1">
        <div className="flex items-center gap-1 text-[10px] text-slate-500 min-w-0 flex-wrap">
          <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
          <span className="font-medium text-slate-700">
            {item.reviewsCount > 0 ? item.rating.toFixed(1) : '5.0'}
          </span>
          <span>({item.reviewsCount})</span>
          <span>•</span>
          <span>{soldCount} terjual</span>
        </div>

        <button
          type="button"
          disabled={!item.available}
          onClick={(e) => {
            e.stopPropagation();
            handleOpenDetail();
          }}
          aria-label={`Pesan ${item.name}`}
          className="w-6 h-6 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center active:scale-90 disabled:bg-slate-200 transition shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}