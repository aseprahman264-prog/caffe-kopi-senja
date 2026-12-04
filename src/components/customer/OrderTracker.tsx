'use client';

import React from 'react';
import { Order } from '@/types/cafe';
import { Clock, ChefHat, BellRing, CheckCircle2 } from 'lucide-react';

export default function OrderTracker({ order }: { order?: Order }) {
  if (!order || order.status === 'completed') return null;

  const statusConfig = {
    pending: {
      icon: Clock,
      bg: 'bg-amber-600',
      badge: 'Menunggu Konfirmasi',
      title: 'Pesanan Diterima Sistem',
      desc: 'Kasir sedang memverifikasi pesananmu...',
    },
    preparing: {
      icon: ChefHat,
      bg: 'bg-sky-700',
      badge: 'Sedang Dibuat',
      title: 'Barista & Kitchen Beraksi',
      desc: 'Pesananmu sedang diracik dengan sepenuh hati.',
    },
    ready: {
      icon: BellRing,
      bg: 'bg-emerald-600',
      badge: 'Siap Disajikan!',
      title: 'Pesanan Sudah Siap',
      desc: 'Silakan ambil di counter atau tunggu diantar ke meja.',
    },
    completed: {
      icon: CheckCircle2,
      bg: 'bg-stone-800',
      badge: 'Selesai',
      title: 'Selamat Menikmati',
      desc: 'Terima kasih telah berkunjung!',
    },
  }[order.status];

  const Icon = statusConfig.icon;

  return (
    <div className={`${statusConfig.bg} text-white p-4 sm:p-5 rounded-2xl shadow-md flex items-center justify-between gap-4`}>
      <div className="flex items-center gap-3.5">
        <div className="p-3 bg-white/20 rounded-2xl animate-pulse">
          <Icon className="w-6 h-6 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider bg-black/25 px-2.5 py-0.5 rounded-full">
              {statusConfig.badge}
            </span>
            <span className="text-xs text-white/90 font-mono">{order.id}</span>
          </div>
          <h3 className="font-bold text-base sm:text-lg mt-1">{statusConfig.title}</h3>
          <p className="text-xs text-white/90">{statusConfig.desc}</p>
        </div>
      </div>
    </div>
  );
}