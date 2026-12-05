'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useCafe, DEFAULT_CATEGORIES } from '@/context/CafeContext';
import { CategoryConfig } from '@/types/cafe';
import {
  Coffee,
  CupSoda,
  Croissant,
  UtensilsCrossed,
  Cake,
  IceCream,
  Pizza,
  Sparkles,
  AlertTriangle,
  Trash2,
  ThumbsUp,
  X,
} from 'lucide-react';

export type AdminFeedbackType = 'success' | 'warning' | 'danger';

export interface AdminFeedbackData {
  id?: number;
  title: string;
  message: string;
  type: AdminFeedbackType;
  loadingText?: string;
}

interface AdminActionFeedbackProps {
  feedback: AdminFeedbackData | null;
  onClose: () => void;
  spinnerDurationMs?: number;
  goodJobDurationMs?: number;
}

const ICON_MAP: Record<CategoryConfig['iconName'], React.ElementType> = {
  Coffee,
  CupSoda,
  Croissant,
  UtensilsCrossed,
  Cake,
  IceCream,
  Pizza,
  Sparkles,
};

const COLOR_MAP: Record<CategoryConfig['colorTheme'], string> = {
  amber: 'from-amber-500 to-orange-600 text-white',
  emerald: 'from-[#0D6E33] to-[#1E8E3E] text-white',
  sky: 'from-sky-500 to-blue-600 text-white',
  rose: 'from-rose-500 to-pink-600 text-white',
  violet: 'from-violet-500 to-purple-600 text-white',
  teal: 'from-teal-500 to-cyan-600 text-white',
};

interface FeedbackDialogContentProps {
  feedback: AdminFeedbackData;
  onClose: () => void;
  spinnerDurationMs: number;
  goodJobDurationMs: number;
}

function FeedbackDialogContent({
  feedback,
  onClose,
  spinnerDurationMs,
  goodJobDurationMs,
}: FeedbackDialogContentProps) {
  const { settings } = useCafe();
  const [phase, setPhase] = useState<'spinning' | 'alert' | 'celebrate'>('spinning');
  const [iconIdx, setIconIdx] = useState(0);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const activeCategories =
    settings?.categories && settings.categories.length > 0
      ? settings.categories
      : DEFAULT_CATEGORIES;

  const slides: Array<
    | { kind: 'logo'; url: string }
    | {
        kind: 'cat';
        iconName: CategoryConfig['iconName'];
        colorTheme: CategoryConfig['colorTheme'];
      }
  > = [];

  if (settings?.logoUrl) {
    slides.push({ kind: 'logo', url: settings.logoUrl });
  }
  activeCategories.forEach((c) => {
    slides.push({ kind: 'cat', iconName: c.iconName, colorTheme: c.colorTheme });
  });

  const slidesCount = Math.max(1, slides.length);

  // Fase 1 -> Fase 2 (Card Alert)
  useEffect(() => {
    const iconTimer = setInterval(() => {
      setIconIdx((prev) => (prev + 1) % slidesCount);
    }, 170);

    const switchToAlertTimer = setTimeout(() => {
      clearInterval(iconTimer);
      setPhase('alert');
    }, spinnerDurationMs);

    return () => {
      clearInterval(iconTimer);
      clearTimeout(switchToAlertTimer);
    };
  }, [slidesCount, spinnerDurationMs]);

  const handleConfirmOk = () => {
    setPhase('celebrate');
  };

  // Fase 3: Stiker PNG Jempol + "Good Job!"
  useEffect(() => {
    if (phase !== 'celebrate') return;
    const finishTimer = setTimeout(() => {
      onCloseRef.current();
    }, goodJobDurationMs);
    return () => clearTimeout(finishTimer);
  }, [phase, goodJobDurationMs]);

  useEffect(() => {
    if (phase !== 'alert') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleConfirmOk();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase]);

  const currentSlide = slides[iconIdx % slidesCount] || slides[0];

  const alertTheme = {
    success: {
      ring: 'border-emerald-200/90',
      glowBg: 'bg-emerald-400/20',
      circleBg: 'from-[#0D6E33] to-[#25A244] text-white shadow-emerald-600/25',
      pingBg: 'bg-emerald-400/30',
      dotColor: 'bg-emerald-400',
      accentDot: 'bg-amber-400',
      pillBg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
      pillText: 'Selesai & Tersimpan',
      btnBg: 'bg-[#1E8E3E] hover:bg-[#167330] shadow-emerald-600/20 text-white',
    },
    warning: {
      ring: 'border-amber-200/90',
      glowBg: 'bg-amber-400/20',
      circleBg: 'from-amber-400 to-orange-500 text-white shadow-amber-500/25',
      pingBg: 'bg-amber-400/30',
      dotColor: 'bg-amber-400',
      accentDot: 'bg-emerald-400',
      pillBg: 'bg-amber-50 text-amber-700 border-amber-200/80',
      pillText: 'Perubahan Status',
      btnBg: 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20 text-white',
    },
    danger: {
      ring: 'border-rose-200/90',
      glowBg: 'bg-rose-400/20',
      circleBg: 'from-rose-500 to-rose-600 text-white shadow-rose-500/25',
      pingBg: 'bg-rose-400/30',
      dotColor: 'bg-rose-400',
      accentDot: 'bg-amber-400',
      pillBg: 'bg-rose-50 text-rose-700 border-rose-200/80',
      pillText: 'Data Dihapus',
      btnBg: 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20 text-white',
    },
  }[feedback.type];

  return (
    <div
      onClick={phase === 'celebrate' ? () => onCloseRef.current() : undefined}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-150 ${
        phase === 'celebrate'
          ? 'bg-slate-950/55 backdrop-blur-xs cursor-pointer'
          : 'bg-slate-950/45 backdrop-blur-[2px]'
      }`}
    >
      <style>{`
        @keyframes drawCheckStroke {
          0% {
            stroke-dashoffset: 36;
            transform: scale(0.85);
          }
          60% {
            stroke-dashoffset: 0;
            transform: scale(1.08);
          }
          100% {
            stroke-dashoffset: 0;
            transform: scale(1);
          }
        }
        @keyframes popBadge {
          0% {
            transform: scale(0.4) rotate(-8deg);
            opacity: 0;
          }
          70% {
            transform: scale(1.08) rotate(2deg);
            opacity: 1;
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }
        @keyframes pngStickerPop {
          0% {
            transform: scale(0.25) rotate(-28deg) translateY(20px);
            opacity: 0;
          }
          45% {
            transform: scale(1.18) rotate(10deg) translateY(-6px);
            opacity: 1;
          }
          70% {
            transform: scale(0.95) rotate(-4deg) translateY(0px);
          }
          100% {
            transform: scale(1) rotate(0deg) translateY(0px);
            opacity: 1;
          }
        }
        @keyframes pngFloat {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-7px) rotate(3deg);
          }
        }
      `}</style>

      {phase === 'spinning' ? (
        /* FASE 1: SPINNER ORBIT MELAYANG TRANSPARAN SEPERTI PNG (TANPA CARD) */
        <div className="relative flex flex-col items-center text-center select-none pointer-events-none animate-in zoom-in-95 duration-150">
          {/* Glow lembut di belakang orbit */}
          <div className="absolute -top-3 w-36 h-36 rounded-full bg-emerald-400/25 blur-2xl" />

          <div className="relative w-24 h-24 flex items-center justify-center mb-3.5">
            <div className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-300/85 animate-[spin_7s_linear_infinite]" />
            <div className="absolute inset-1.5 rounded-full border-[3px] border-transparent border-t-emerald-400 border-r-amber-400 animate-spin" />

            <div className="relative w-16 h-16 rounded-full bg-white/95 shadow-[0_12px_30px_rgba(0,0,0,0.35)] border-2 border-white flex items-center justify-center overflow-hidden p-1">
              {currentSlide?.kind === 'logo' ? (
                <img
                  src={currentSlide.url}
                  alt={settings?.posTitle || 'Logo'}
                  className="w-full h-full object-cover rounded-full"
                />
              ) : currentSlide?.kind === 'cat' ? (
                (() => {
                  const CatIcon = ICON_MAP[currentSlide.iconName] || Coffee;
                  const grad = COLOR_MAP[currentSlide.colorTheme] || COLOR_MAP.emerald;
                  return (
                    <div
                      className={`w-full h-full rounded-full bg-gradient-to-br ${grad} flex items-center justify-center`}
                    >
                      <CatIcon className="w-7 h-7" />
                    </div>
                  );
                })()
              ) : null}
            </div>
          </div>

          <p
            style={{
              textShadow: '0 2px 10px rgba(0,0,0,0.6)',
            }}
            className="text-sm sm:text-base font-semibold text-white tracking-tight"
          >
            {feedback.loadingText || 'Memproses Data...'}
          </p>
          <span className="mt-1 px-3 py-0.5 rounded-full bg-slate-900/55 backdrop-blur-md border border-white/20 text-[11px] font-normal text-slate-100">
            Mohon tunggu sebentar
          </span>
        </div>
      ) : phase === 'alert' ? (
        /* FASE 2: CARD ALERT HASIL AKSI */
        <div
          className={`relative overflow-hidden bg-white rounded-3xl border ${alertTheme.ring} shadow-2xl p-6 sm:p-7 max-w-sm w-full flex flex-col items-center text-center animate-in zoom-in-95 fade-in duration-200`}
        >
          <div
            className={`pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-48 rounded-full blur-2xl ${alertTheme.glowBg}`}
          />

          <button
            type="button"
            onClick={handleConfirmOk}
            aria-label="Tutup"
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-slate-100/90 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer transition z-10"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative w-24 h-24 flex items-center justify-center mb-3">
            <span
              className={`absolute inset-3 rounded-full animate-ping ${alertTheme.pingBg}`}
              style={{ animationDuration: '1.8s' }}
            />
            <span
              className={`absolute top-1.5 left-4 w-2 h-2 rounded-full ${alertTheme.dotColor} animate-bounce`}
              style={{ animationDelay: '0.1s' }}
            />
            <span
              className={`absolute top-2.5 right-3 w-2.5 h-2.5 rounded-full ${alertTheme.accentDot} animate-bounce`}
              style={{ animationDelay: '0.25s' }}
            />
            <span
              className={`absolute bottom-2 left-3 w-1.5 h-1.5 rounded-full ${alertTheme.accentDot} animate-pulse`}
            />
            <span
              className={`absolute bottom-1.5 right-4 w-2 h-2 rounded-full ${alertTheme.dotColor} animate-pulse`}
            />

            <div
              style={{ animation: 'popBadge 0.42s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
              className={`relative w-16 h-16 rounded-full bg-gradient-to-br ${alertTheme.circleBg} shadow-lg flex items-center justify-center`}
            >
              {feedback.type === 'success' ? (
                <svg
                  viewBox="0 0 28 28"
                  fill="none"
                  className="w-8 h-8 text-white"
                  aria-hidden="true"
                >
                  <path
                    d="M6.5 14.5L11.5 19.5L21.5 9.5"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      strokeDasharray: 36,
                      strokeDashoffset: 0,
                      animation: 'drawCheckStroke 0.48s ease-out 0.12s both',
                    }}
                  />
                </svg>
              ) : feedback.type === 'warning' ? (
                <AlertTriangle className="w-8 h-8 animate-bounce" />
              ) : (
                <Trash2 className="w-8 h-8" />
              )}
            </div>
          </div>

          <span
            className={`px-3 py-0.5 rounded-full border text-[10px] font-medium uppercase tracking-wider mb-2 ${alertTheme.pillBg}`}
          >
            {alertTheme.pillText}
          </span>

          <h3 className="text-base sm:text-lg font-semibold text-slate-900">
            {feedback.title}
          </h3>
          <p className="text-xs sm:text-sm font-normal text-slate-500 mt-1.5 leading-relaxed">
            {feedback.message}
          </p>

          <button
            type="button"
            onClick={handleConfirmOk}
            className={`mt-5 w-full py-2.5 px-4 rounded-full text-xs sm:text-sm font-medium shadow-sm transition active:scale-95 cursor-pointer ${alertTheme.btnBg}`}
          >
            Oke, Mengerti
          </button>
        </div>
      ) : (
        /* FASE 3: STIKER PNG MELAYANG (TANPA CARD) JEMPOL + "GOOD JOB!" */
        <div
          style={{ animation: 'pngStickerPop 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
          className="relative flex flex-col items-center text-center select-none pointer-events-none"
        >
          <div className="absolute top-2 w-44 h-44 rounded-full bg-amber-400/35 blur-3xl" />

          <div
            style={{ animation: 'pngFloat 1.6s ease-in-out 0.55s infinite' }}
            className="relative w-28 h-28 flex items-center justify-center"
          >
            <Sparkles className="w-6 h-6 text-amber-300 fill-amber-300 absolute -top-1 left-2 drop-shadow-[0_2px_8px_rgba(251,191,36,0.9)] animate-bounce" />
            <Sparkles
              className="w-7 h-7 text-emerald-300 fill-emerald-300 absolute top-1 right-0 drop-shadow-[0_2px_8px_rgba(52,211,153,0.9)] animate-bounce"
              style={{ animationDelay: '0.18s' }}
            />
            <Sparkles
              className="w-5 h-5 text-yellow-200 fill-yellow-200 absolute bottom-2 left-0 drop-shadow-[0_2px_8px_rgba(254,240,138,0.9)] animate-pulse"
            />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-300 absolute bottom-3 right-3 animate-ping" />

            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-orange-500 border-4 border-white shadow-[0_14px_35px_rgba(0,0,0,0.45)] flex items-center justify-center">
              <ThumbsUp className="w-12 h-12 text-white fill-white/25 stroke-[2.5] drop-shadow-[0_3px_6px_rgba(0,0,0,0.25)]" />
            </div>
          </div>

          <div className="mt-3 flex flex-col items-center">
            <span
              style={{
                textShadow:
                  '0 3px 0 rgba(15,23,42,0.55), 0 8px 24px rgba(0,0,0,0.5)',
              }}
              className="text-3xl sm:text-4xl font-bold tracking-tight text-white"
            >
              Good Job!
            </span>
            <span className="mt-1.5 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-medium text-white shadow-lg">
              Mantap, data berhasil diperbarui
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminActionFeedback({
  feedback,
  onClose,
  spinnerDurationMs = 700,
  goodJobDurationMs = 1900,
}: AdminActionFeedbackProps) {
  if (!feedback) return null;

  const instanceKey = `${feedback.id ?? ''}-${feedback.type}-${feedback.title}-${feedback.message}`;

  return (
    <FeedbackDialogContent
      key={instanceKey}
      feedback={feedback}
      onClose={onClose}
      spinnerDurationMs={spinnerDurationMs}
      goodJobDurationMs={goodJobDurationMs}
    />
  );
}