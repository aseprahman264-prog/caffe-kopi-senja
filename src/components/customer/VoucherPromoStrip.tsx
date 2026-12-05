'use client';

import React from 'react';
import { useCafe } from '@/context/CafeContext';
import { TicketPercent } from 'lucide-react';

export default function VoucherPromoStrip() {
  const { settings } = useCafe();

  const activeVouchers = (settings.vouchers || []).filter((v) => v.active);
  if (activeVouchers.length === 0) return null;

  return (
    <section aria-label="Voucher Promo Aktif" className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-1.5 shrink-0">
          <TicketPercent className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" />
          <h3 className="text-xs sm:text-sm font-extrabold text-slate-800">
            Voucher Promo
          </h3>
        </div>
        <span className="text-[10px] sm:text-[11px] font-semibold text-slate-400 truncate">
          Pakai kode saat checkout
        </span>
      </div>

      <div className="flex gap-2.5 overflow-x-auto pb-0.5 no-scrollbar snap-x snap-mandatory">
        {activeVouchers.map((v) => {
          if (v.imageUrl) {
            return (
              <div
                key={v.id}
                className="snap-start shrink-0 w-[225px] sm:w-[300px] h-[84px] sm:h-[112px] rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200/90 shadow-2xs bg-slate-100"
              >
                <img
                  src={v.imageUrl}
                  alt={v.code}
                  className="w-full h-full object-cover"
                />
              </div>
            );
          }

          const discountBadge =
            v.discountType === 'percent'
              ? `Diskon ${v.discountValue}%`
              : `Hemat Rp ${v.discountValue.toLocaleString('id-ID')}`;

          return (
            <div
              key={v.id}
              className="snap-start shrink-0 w-[225px] sm:w-[290px] rounded-xl sm:rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-amber-50/60 border border-emerald-200/80 p-2.5 sm:p-3.5 flex flex-col justify-between gap-2 shadow-2xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-extrabold">
                    {discountBadge}
                  </span>
                  <p className="text-[11px] sm:text-xs font-bold text-slate-700 line-clamp-1 mt-1">
                    {v.description ||
                      (v.minOrder > 0
                        ? `Min. belanja Rp ${v.minOrder.toLocaleString('id-ID')}`
                        : 'Berlaku untuk semua menu')}
                  </p>
                </div>
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <TicketPercent className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
              </div>

              <div className="pt-1.5 border-t border-dashed border-emerald-200 flex items-center justify-between gap-2">
                <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500">
                  Kode:
                </span>
                <span className="text-[11px] sm:text-xs font-extrabold tracking-widest uppercase text-emerald-950 bg-white px-2 py-0.5 rounded-md border border-emerald-200/80">
                  {v.code}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}