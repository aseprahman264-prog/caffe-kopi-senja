'use client';

import React from 'react';
import Link from 'next/link';
import { useCafe } from '@/context/CafeContext';
import { Coffee, Sparkles, MapPin, ShoppingBag, Pencil } from 'lucide-react';

export default function Navbar() {
  const { cart, customer, settings, clearCustomerSession } = useCafe();
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-6xl mx-auto px-3.5 sm:px-4 py-3 flex items-center justify-between gap-2">
        {/* Kiri: Logo & Nama Kafe Dinamis */}
        <div className="flex items-center gap-3 min-w-0">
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

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight truncate">
                {settings.cafeName}
              </span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
            </div>

            {customer && (
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5 flex-wrap">
                <span className="inline-flex items-center gap-1 font-extrabold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                  <MapPin className="w-3 h-3 text-rose-500" />
                  Meja #{customer.tableNumber}
                </span>
                <span>•</span>
                <span className="font-semibold text-slate-700 truncate max-w-[140px] sm:max-w-none">
                  {customer.name}
                </span>
                <button
                  type="button"
                  onClick={clearCustomerSession}
                  aria-label="Ubah Nama atau Meja"
                  className="text-slate-400 hover:text-emerald-600 p-0.5 transition cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Kanan: Tombol Keranjang */}
        <Link
          href="/cart"
          className="relative p-2.5 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-200/80 text-slate-700 hover:text-emerald-700 transition active:scale-95 shrink-0"
        >
          <ShoppingBag className="w-5 h-5" />
          {totalQty > 0 && (
            <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[10px] font-extrabold min-w-5 h-5 px-1 rounded-full flex items-center justify-center shadow-xs">
              {totalQty}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}