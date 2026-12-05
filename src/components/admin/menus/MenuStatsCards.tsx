'use client';

import React from 'react';
import { PackageCheck, XCircle, Layers, Award } from 'lucide-react';

interface MenuStatsCardsProps {
  availableCount: number;
  outOfStockCount: number;
  totalCount: number;
  featuredCount: number;
}

export default function MenuStatsCards({
  availableCount,
  outOfStockCount,
  totalCount,
  featuredCount,
}: MenuStatsCardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-emerald-600 text-white p-3.5 sm:p-5 shadow-xs">
        <PackageCheck className="w-16 h-16 sm:w-24 sm:h-24 text-white/15 absolute -right-2 -bottom-3 sm:-right-3 sm:-bottom-4 pointer-events-none" />
        <div className="relative z-10 space-y-2 sm:space-y-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center">
            <PackageCheck className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <p className="text-[11px] sm:text-xs font-semibold text-emerald-100">Menu Tersedia</p>
            <p className="text-base sm:text-2xl font-extrabold tracking-tight mt-0.5">
              {availableCount} Item
            </p>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-rose-600 text-white p-3.5 sm:p-5 shadow-xs">
        <XCircle className="w-16 h-16 sm:w-24 sm:h-24 text-white/15 absolute -right-2 -bottom-3 sm:-right-3 sm:-bottom-4 pointer-events-none" />
        <div className="relative z-10 space-y-2 sm:space-y-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center">
            <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <p className="text-[11px] sm:text-xs font-semibold text-rose-100">Stok Habis</p>
            <p className="text-base sm:text-2xl font-extrabold tracking-tight mt-0.5">
              {outOfStockCount} Item
            </p>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-violet-600 text-white p-3.5 sm:p-5 shadow-xs">
        <Layers className="w-16 h-16 sm:w-24 sm:h-24 text-white/15 absolute -right-2 -bottom-3 sm:-right-3 sm:-bottom-4 pointer-events-none" />
        <div className="relative z-10 space-y-2 sm:space-y-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center">
            <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <p className="text-[11px] sm:text-xs font-semibold text-violet-100">Total Katalog</p>
            <p className="text-base sm:text-2xl font-extrabold tracking-tight mt-0.5">
              {totalCount} Menu
            </p>
          </div>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-amber-500 text-white p-3.5 sm:p-5 shadow-xs">
        <Award className="w-16 h-16 sm:w-24 sm:h-24 text-white/15 absolute -right-2 -bottom-3 sm:-right-3 sm:-bottom-4 pointer-events-none" />
        <div className="relative z-10 space-y-2 sm:space-y-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center">
            <Award className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <p className="text-[11px] sm:text-xs font-semibold text-amber-100">Menu Sorotan</p>
            <p className="text-base sm:text-2xl font-extrabold tracking-tight mt-0.5">
              {featuredCount} Item
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}