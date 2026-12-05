'use client';

import React from 'react';
import Link from 'next/link';
import { useCafe } from '@/context/CafeContext';
import {
  Coffee,
  MapPin,
  ShoppingCart,
  Pencil,
  CalendarOff,
  Lock,
} from 'lucide-react';

export default function Navbar() {
  const { cart, customer, settings, storeStatusInfo, clearCustomerSession } = useCafe();
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const isHolidayClosed = !storeStatusInfo.isOpen && Boolean(storeStatusInfo.holidayReason);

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
            <span className="font-extrabold text-sm sm:text-base text-slate-900 tracking-tight truncate block">
              {settings.cafeName}
            </span>

            {customer && (
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-0.5 flex-wrap">
                <span className="inline-flex items-center gap-1 font-extrabold text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                  <MapPin className="w-3 h-3 text-rose-500" />
                  Meja #{customer.tableNumber}
                </span>
                <span>•</span>
                <span className="font-semibold text-slate-700 truncate max-w-[120px] sm:max-w-none">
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

        {/* Kanan: Status Toko + Ikon Keranjang Berwarna */}
        <div className="flex items-center gap-3 shrink-0">
          {!storeStatusInfo.isOpen && (
            <span
              className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${
                isHolidayClosed
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
            >
              {isHolidayClosed ? (
                <>
                  <CalendarOff className="w-3 h-3 text-amber-600" />
                  <span>Libur</span>
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3 text-rose-600" />
                  <span>Tutup</span>
                </>
              )}
            </span>
          )}

          <Link
            href="/cart"
            aria-label="Buka Keranjang"
            className="group relative p-1.5 text-emerald-600 hover:text-emerald-700 transition-transform hover:scale-110 active:scale-95 shrink-0"
          >
            <ShoppingCart className="w-6 h-6 stroke-[2.25]" />
            {totalQty > 0 && (
              <span className="absolute -top-1 -right-1.5 bg-rose-500 text-white text-[10px] font-extrabold min-w-5 h-5 px-1 rounded-full flex items-center justify-center ring-2 ring-white shadow-2xs">
                {totalQty}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}