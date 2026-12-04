'use client';

import React, { useState } from 'react';
import { Order } from '@/types/cafe';
import { useCafe } from '@/context/CafeContext';
import {
  Clock,
  ChefHat,
  BellRing,
  CheckCircle2,
  Star,
  Send,
  Sparkles,
  X,
} from 'lucide-react';

const STEPS = [
  {
    key: 'pending',
    label: 'Diterima',
    icon: Clock,
  },
  {
    key: 'preparing',
    label: 'Dibuat',
    icon: ChefHat,
  },
  {
    key: 'ready',
    label: 'Siap Antar',
    icon: BellRing,
  },
  {
    key: 'completed',
    label: 'Selesai',
    icon: CheckCircle2,
  },
] as const;

export default function OrderTracker({ order }: { order?: Order }) {
  const { rateOrder } = useCafe();
  const [selectedStars, setSelectedStars] = useState<number>(5);
  const [hoverStars, setHoverStars] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dismissedOrderIds, setDismissedOrderIds] = useState<string[]>([]);

  if (!order || dismissedOrderIds.includes(order.id)) return null;

  const currentStepIdx = STEPS.findIndex((s) => s.key === order.status);
  const isCompleted = order.status === 'completed';
  const hasRated = typeof order.rating === 'number' && order.rating > 0;

  const statusMeta = {
    pending: {
      badge: 'Menunggu Konfirmasi',
      badgeStyle: 'bg-amber-100 text-amber-800 border-amber-200',
      accentBar: 'bg-amber-500',
      progressWidth: '16%',
      title: 'Pesanan Diterima Sistem',
      desc: 'Kasir sedang memverifikasi pesananmu...',
    },
    preparing: {
      badge: 'Sedang Dibuat',
      badgeStyle: 'bg-sky-100 text-sky-800 border-sky-200',
      accentBar: 'bg-sky-600',
      progressWidth: '50%',
      title: 'Barista & Kitchen Beraksi',
      desc: 'Pesananmu sedang diracik dengan sepenuh hati.',
    },
    ready: {
      badge: 'Siap Disajikan!',
      badgeStyle: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      accentBar: 'bg-emerald-600',
      progressWidth: '84%',
      title: 'Pesanan Sudah Siap!',
      desc: 'Kru kami segera mengantarkan pesanan ke mejamu.',
    },
    completed: {
      badge: 'Pesanan Selesai',
      badgeStyle: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      accentBar: 'bg-emerald-600',
      progressWidth: '100%',
      title: 'Selamat Menikmati Sajianmu!',
      desc: hasRated
        ? 'Terima kasih atas penilaian dan ulasanmu!'
        : 'Pesanan telah tiba. Yuk beri rating untuk pelayanan & sajian kami!',
    },
  }[order.status];

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStars < 1 || isSubmitting) return;
    setIsSubmitting(true);
    await rateOrder(order.id, selectedStars, comment);
    setIsSubmitting(false);
  };

  const handleDismiss = () => {
    setDismissedOrderIds((prev) => [...prev, order.id]);
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
      {/* Header Status & Nomor Order */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${statusMeta.badgeStyle}`}
            >
              {!isCompleted && (
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-ping" />
              )}
              {statusMeta.badge}
            </span>
            <span className="text-xs font-mono font-bold text-slate-500">
              {order.id} • {order.createdAt}
            </span>
          </div>
          <h3 className="font-extrabold text-base sm:text-lg text-slate-900">
            {statusMeta.title}
          </h3>
          <p className="text-xs text-slate-500">{statusMeta.desc}</p>
        </div>

        {/* Tombol Tutup muncul setelah pesanan selesai & sudah dirating */}
        {isCompleted && hasRated && (
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Tutup status pesanan"
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Live 4-Step Visual Tracking Bar */}
      <div className="relative pt-1">
        <div
          aria-hidden="true"
          className="absolute top-5.5 left-7 right-7 h-1 bg-slate-100 rounded-full overflow-hidden"
        >
          <div
            style={{ width: statusMeta.progressWidth }}
            className={`h-full rounded-full transition-all duration-700 ${statusMeta.accentBar}`}
          />
        </div>

        <div className="relative grid grid-cols-4 gap-1 text-center">
          {STEPS.map((step, idx) => {
            const StepIcon = step.icon;
            const isDone = idx < currentStepIdx;
            const isCurrent = idx === currentStepIdx;

            return (
              <div key={step.key} className="flex flex-col items-center space-y-1.5">
                <div
                  className={`relative w-9 h-9 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                    isCurrent
                      ? `${statusMeta.accentBar} text-white scale-110 shadow-xs ring-4 ring-slate-100`
                      : isDone
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {isCurrent && !isCompleted && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-2xl animate-ping opacity-25 bg-current"
                    />
                  )}
                  <StepIcon className="w-4 h-4 relative z-10" />
                </div>
                <span
                  className={`text-[10px] leading-tight ${
                    isCurrent
                      ? 'font-extrabold text-slate-900'
                      : isDone
                      ? 'font-bold text-emerald-700'
                      : 'font-medium text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Form Rating Bintang Otomatis Muncul Saat Pesanan Selesai */}
      {isCompleted && !hasRated && (
        <form
          onSubmit={handleSubmitRating}
          className="rounded-2xl bg-amber-50/70 border border-amber-200/80 p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Bagaimana rasa & pelayanan kami?
            </span>
            <span className="text-[11px] font-extrabold text-amber-700">
              {hoverStars || selectedStars} / 5 Bintang
            </span>
          </div>

          {/* 5 Tombol Bintang Interaktif */}
          <div className="flex items-center justify-center gap-2 py-1">
            {[1, 2, 3, 4, 5].map((starVal) => {
              const active = starVal <= (hoverStars || selectedStars);
              return (
                <button
                  key={starVal}
                  type="button"
                  onMouseEnter={() => setHoverStars(starVal)}
                  onMouseLeave={() => setHoverStars(0)}
                  onClick={() => setSelectedStars(starVal)}
                  className="p-1.5 rounded-xl transition-transform hover:scale-115 active:scale-95 cursor-pointer"
                >
                  <Star
                    className={`w-7 h-7 transition-colors ${
                      active
                        ? 'fill-amber-400 text-amber-400 drop-shadow-2xs'
                        : 'text-slate-300 fill-white'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tulis komentar singkat (opsional)..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-amber-200 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 active:scale-95 transition shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Kirim</span>
            </button>
          </div>
        </form>
      )}

      {/* Tampilan Ringkasan Rating Setelah Dikirim */}
      {isCompleted && hasRated && (
        <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-3.5 h-3.5 ${
                    s <= (order.rating || 0)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-extrabold text-emerald-900">
              Ulasanmu terkirim!
            </span>
          </div>
          {order.reviewComment && (
            <span className="text-[11px] text-emerald-800 italic truncate max-w-[160px]">
              &ldquo;{order.reviewComment}&rdquo;
            </span>
          )}
        </div>
      )}
    </div>
  );
}