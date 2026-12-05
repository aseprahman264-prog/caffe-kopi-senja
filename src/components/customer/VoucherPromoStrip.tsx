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
        <div className="flex items-center gap-1.5">
          <TicketPercent className="w-3.5 h-3.5 text-rose-600" />
          <h3 className="text-xs font-semibold text-slate-900">Voucher Promo</h3>
        </div>
        <span className="text-[10px] text-slate-400">Pakai kode saat checkout</span>
      </div>

      {/* Grid 2 Kolom Rapi Tanpa Scroll Samping */}
      <div className="grid grid-cols-2 gap-2">
        {activeVouchers.map((v) => {
          if (v.imageUrl) {
            return (
              <div
                key={v.id}
                className="h-20 rounded-xl overflow-hidden border border-slate-200/80 bg-slate-100"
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
              : `Hemat Rp${Math.round(v.discountValue / 1000)}rb`;

          return (
            <div
              key={v.id}
              className="rounded-xl bg-rose-50/70 border border-rose-200/80 p-2.5 flex flex-col justify-between gap-1.5"
            >
              <div className="min-w-0">
                <span className="inline-block px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-semibold">
                  {discountBadge}
                </span>
                <p className="text-[11px] text-slate-700 line-clamp-1 mt-1">
                  {v.description ||
                    (v.minOrder > 0
                      ? `Min. Rp${v.minOrder.toLocaleString('id-ID')}`
                      : 'Semua menu')}
                </p>
              </div>

              <div className="pt-1 border-t border-dashed border-rose-200 flex items-center justify-between gap-1">
                <span className="text-[10px] text-slate-500">Kode:</span>
                <span className="text-[10px] font-mono font-semibold uppercase text-rose-700 bg-white px-1.5 py-0.5 rounded border border-rose-200">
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