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
    <header className="bg-emerald-100/75 border-b border-emerald-200/50">
      <div className="max-w-lg mx-auto px-3.5 py-2.5 flex items-center justify-between gap-2">
        {/* Kiri: Logo & Nama Kafe + Meja */}
        <div className="flex items-center gap-2.5 min-w-0">
          {settings.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={settings.cafeName}
              className="w-9 h-9 rounded-xl object-cover border border-white/80 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Coffee className="w-4 h-4" />
            </div>
          )}

          <div className="min-w-0">
            <span className="font-semibold text-[13px] text-slate-900 tracking-tight truncate block">
              {settings.cafeName}
            </span>

            {customer && (
              <div className="flex items-center gap-1 text-[11px] text-slate-600 mt-0.5">
                <MapPin className="w-3 h-3 text-emerald-700 shrink-0" />
                <span className="font-medium text-emerald-800">
                  Meja #{customer.tableNumber}
                </span>
                <span className="text-slate-400">•</span>
                <span className="truncate max-w-[110px]">{customer.name}</span>
                <button
                  type="button"
                  onClick={clearCustomerSession}
                  aria-label="Ubah Nama atau Meja"
                  className="text-slate-500 hover:text-emerald-700 p-0.5 transition cursor-pointer"
                >
                  <Pencil className="w-2.5 h-2.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Kanan: Status Toko + Ikon Keranjang */}
        <div className="flex items-center gap-2 shrink-0">
          {!storeStatusInfo.isOpen && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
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
            className="relative p-1.5 rounded-full bg-white/80 hover:bg-white text-slate-800 transition shrink-0"
          >
            <ShoppingCart className="w-4 h-4" />
            {totalQty > 0 && (
              <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-semibold min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                {totalQty}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}