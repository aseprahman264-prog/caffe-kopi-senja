'use client';

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useCafe } from '@/context/CafeContext';
import BrandLoader from '@/components/common/BrandLoader';
import {
  Coffee,
  User,
  Hash,
  ArrowRight,
  Sparkles,
  Wifi,
  Clock,
  MapPin,
  Star,
  ShieldCheck,
  UtensilsCrossed,
  Award,
  Armchair,
  QrCode,
  AlertTriangle,
  BellRing,
  UserCheck,
  Utensils,
  TicketPercent,
  Lock,
  CalendarOff,
} from 'lucide-react';

interface WelcomeFormProps {
  initialTable?: string;
}

const CURRENT_YEAR = 2026;

export default function WelcomeForm({ initialTable = '' }: WelcomeFormProps) {
  const { saveCustomerSession, settings, storeStatusInfo, orders, cafeRatingSummary } =
    useCafe();
  const [name, setName] = useState('');
  const [manualTable, setManualTable] = useState('');
  const [activeTrackStep, setActiveTrackStep] = useState(0);
  const [activeVoucherIdx, setActiveVoucherIdx] = useState(0);
  const [isEnteringMenu, setIsEnteringMenu] = useState(false);

  const enterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
    };
  }, []);

  // Animasi looping otomatis untuk Alur Pemesanan (Step 0 -> 1 -> 2 -> ulang)
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTrackStep((prev) => (prev + 1) % 3);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  const activeVouchers = useMemo(() => {
    return (settings.vouchers || []).filter((v) => v.active);
  }, [settings.vouchers]);

  // Auto-slide jika voucher aktif lebih dari 1
  useEffect(() => {
    if (activeVouchers.length <= 1) return;
    const timer = setInterval(() => {
      setActiveVoucherIdx((prev) => (prev + 1) % activeVouchers.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [activeVouchers.length]);

  const safeVoucherIdx =
    activeVouchers.length > 0 ? activeVoucherIdx % activeVouchers.length : 0;
  const currentVoucher = activeVouchers[safeVoucherIdx];

  const isLockedByQr = Boolean(initialTable);
  const activeTable = isLockedByQr ? initialTable : manualTable;

  const totalTables = Math.max(1, Math.min(100, settings.tableCount || 15));
  const allTables = Array.from({ length: totalTables }, (_, i) =>
    String(i + 1).padStart(2, '0')
  );

  const occupiedMap = useMemo(() => {
    const map: Record<string, { customerName: string; source: 'order' | 'manual' }> = {};

    orders.forEach((order) => {
      const rawTable = order.tableNumber?.trim().toUpperCase();
      if (order.status !== 'completed' && rawTable && rawTable !== 'TAKEAWAY' && rawTable !== '00') {
        const key = rawTable.padStart(2, '0');
        map[key] = {
          customerName: order.customerName,
          source: 'order',
        };
      }
    });

    const manualOccupied = settings.occupiedTables || [];
    const guestNames = settings.tableGuests || {};
    manualOccupied.forEach((t) => {
      const clean = t.trim().toUpperCase();
      if (!clean || clean === 'TAKEAWAY' || clean === '00') return;
      const key = clean.padStart(2, '0');
      if (!map[key]) {
        map[key] = {
          customerName: guestNames[key] || 'Tamu di Meja',
          source: 'manual',
        };
      }
    });

    return map;
  }, [orders, settings.occupiedTables, settings.tableGuests]);

  const formattedSelectedTable = activeTable ? activeTable.trim().padStart(2, '0') : '';
  const selectedTableOccupant = formattedSelectedTable
    ? occupiedMap[formattedSelectedTable]
    : undefined;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeStatusInfo.isOpen || isEnteringMenu) return;
    if (!name.trim() || !activeTable.trim()) return;

    const cleanName = name.trim();
    const formattedTable = activeTable.trim().padStart(2, '0');

    setIsEnteringMenu(true);

    enterTimerRef.current = setTimeout(() => {
      void saveCustomerSession({
        name: cleanName,
        tableNumber: formattedTable,
      });
    }, 550);
  };

  if (isEnteringMenu) {
    return <BrandLoader subtitle="Menyiapkan daftar menu..." />;
  }

  const isHolidayClosed = !storeStatusInfo.isOpen && Boolean(storeStatusInfo.holidayReason);

  const trackingSteps = [
    {
      num: '1',
      title: 'Isi Data',
      sub: 'Nama & meja',
      icon: UserCheck,
      activeBox: 'bg-emerald-600 text-white ring-4 ring-emerald-100 scale-110 shadow-sm',
      idleBox: 'bg-emerald-50 border border-emerald-200 text-emerald-600',
      activeBadge: 'bg-slate-900 text-white',
      idleBadge: 'bg-emerald-600 text-white',
      activeSub: 'text-emerald-600 font-semibold',
    },
    {
      num: '2',
      title: 'Pilih Menu',
      sub: '& bayar order',
      icon: Utensils,
      activeBox: 'bg-sky-600 text-white ring-4 ring-sky-100 scale-110 shadow-sm',
      idleBox: 'bg-sky-50 border border-sky-200 text-sky-600',
      activeBadge: 'bg-slate-900 text-white',
      idleBadge: 'bg-sky-600 text-white',
      activeSub: 'text-sky-600 font-semibold',
    },
    {
      num: '3',
      title: 'Pesanan Tiba',
      sub: 'Diantar ke meja',
      icon: Coffee,
      activeBox: 'bg-amber-500 text-white ring-4 ring-amber-100 scale-110 shadow-sm',
      idleBox: 'bg-amber-50 border border-amber-200 text-amber-600',
      activeBadge: 'bg-slate-900 text-white',
      idleBadge: 'bg-amber-500 text-white',
      activeSub: 'text-amber-600 font-semibold',
    },
  ];

  const progressWidth = activeTrackStep === 0 ? '15%' : activeTrackStep === 1 ? '55%' : '100%';
  const progressColor =
    activeTrackStep === 0
      ? 'bg-emerald-500'
      : activeTrackStep === 1
      ? 'bg-sky-500'
      : 'bg-amber-500';

  return (
    <div className="min-h-dvh bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navbar Bersih Khusus Pelanggan */}
      <header className="bg-white border-b border-slate-100 shrink-0">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-2">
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
                <span className="font-semibold text-sm sm:text-base text-slate-900 tracking-tight truncate">
                  {settings.cafeName}
                </span>
                <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
              </div>
              <span className="text-[11px] text-slate-400 font-normal block truncate">
                {settings.tagline}
              </span>
            </div>
          </div>

          {/* Badge Status Buka / Libur / Tutup Real-Time */}
          {storeStatusInfo.isOpen ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-medium shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Kafe Buka</span>
            </div>
          ) : isHolidayClosed ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium shrink-0">
              <CalendarOff className="w-3.5 h-3.5 text-amber-600" />
              <span>Kafe Libur</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium shrink-0">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>Kafe Tutup</span>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col justify-between lg:justify-center max-w-5xl w-full mx-auto px-4 pt-5 pb-4 sm:py-10 gap-5">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center">
          {/* Kolom Kiri: Logo Kafe + Branding & Highlight Ikon */}
          <div className="lg:col-span-6 space-y-3.5 sm:space-y-5 text-center lg:text-left">
            <div className="flex flex-col items-center lg:items-start gap-3">
              {settings.logoUrl ? (
                <div className="p-1.5 rounded-3xl bg-white border border-slate-200/90 shadow-xs">
                  <img
                    src={settings.logoUrl}
                    alt={settings.cafeName}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover"
                  />
                </div>
              ) : (
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                  <Coffee className="w-8 h-8 sm:w-10 sm:h-10" />
                </div>
              )}

              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200/70 text-amber-700 text-xs font-medium">
                <Award className="w-3.5 h-3.5 text-amber-600" />
                <span>Self-Order Digital Tanpa Antre</span>
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-semibold text-slate-900 tracking-tight leading-tight">
                Selamat Datang di{' '}
                <span className="text-emerald-600">{settings.cafeName}</span>
              </h1>
              <p className="text-xs sm:text-base font-normal text-slate-500 leading-relaxed max-w-md mx-auto lg:mx-0">
                {isLockedByQr
                  ? `Nomor Meja #${initialTable} terdeteksi otomatis dari QR Code. Cukup masukkan namamu untuk mulai memesan.`
                  : 'Isi nama dan nomor mejamu di bawah untuk menikmati racikan kopi pilihan, minuman segar, serta hidangan hangat langsung ke mejamu.'}
              </p>
            </div>

            {/* 3 Kartu Info Singkat Real-Time (Desktop / Tablet) */}
            <div className="hidden sm:grid grid-cols-3 gap-3 pt-1">
              <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 text-left space-y-2 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center">
                  <Wifi className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-normal">High-Speed WiFi</p>
                  <p className="text-xs font-semibold text-slate-800 truncate">
                    {settings.wifiPassword || 'Free Guest WiFi'}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 text-left space-y-2 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-500 flex items-center justify-center">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-normal">Rating Pelanggan</p>
                  <p className="text-xs font-semibold text-slate-800">
                    {cafeRatingSummary.averageRating} / 5.0 (
                    {cafeRatingSummary.totalReviews.toLocaleString('id-ID')})
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-3.5 text-left space-y-2 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-400 font-normal">Jam Operasional</p>
                  <p className="text-xs font-semibold text-slate-800">
                    {storeStatusInfo.scheduleLabel}
                  </p>
                </div>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-2.5 text-xs font-normal text-slate-500 pt-1">
              <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
              </div>
              <span>
                Keranjang & data mejamu otomatis tersimpan di perangkat ini meskipun halaman
                di-refresh.
              </span>
            </div>
          </div>

          {/* Kolom Kanan: Card Formulir Check-In Meja + Info Pendukung HP */}
          <div className="lg:col-span-6 space-y-3 max-w-md mx-auto w-full">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-sm w-full space-y-4 sm:space-y-5">
              {/* Header Registrasi Meja Centered (HP & Desktop) */}
              <div className="flex flex-col items-center text-center border-b border-slate-100 pb-4 space-y-2">
                <div className="w-11 h-11 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center">
                  <UtensilsCrossed className="w-5 h-5" />
                </div>
                <div className="space-y-0.5">
                  <h2 className="text-base sm:text-lg font-semibold text-slate-900">
                    Registrasi Meja
                  </h2>
                  <p className="text-xs font-normal text-slate-400">
                    {isLockedByQr
                      ? 'Nomor meja terkunci otomatis sesuai QR meja'
                      : 'Lengkapi data di bawah sebelum memilih menu'}
                  </p>
                </div>
              </div>

              {/* Peringatan Jika Toko Sedang Tutup atau Libur */}
              {!storeStatusInfo.isOpen && (
                <div
                  className={`rounded-2xl border p-3.5 flex items-start gap-2.5 ${
                    isHolidayClosed
                      ? 'bg-amber-50 border-amber-200 text-amber-950'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  {isHolidayClosed ? (
                    <CalendarOff className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  ) : (
                    <Lock className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div className="text-xs leading-relaxed">
                    <p className="font-semibold">
                      {isHolidayClosed
                        ? storeStatusInfo.holidayReason
                        : 'Pemesanan Online Sedang Tutup'}
                    </p>
                    <p
                      className={`mt-0.5 font-normal ${
                        isHolidayClosed ? 'text-amber-900' : 'text-rose-800'
                      }`}
                    >
                      {settings.closedMessage}
                    </p>
                    <p
                      className={`text-[11px] font-medium mt-1 ${
                        isHolidayClosed ? 'text-amber-700' : 'text-rose-700'
                      }`}
                    >
                      Jam Operasional Normal: {storeStatusInfo.scheduleLabel}
                    </p>
                  </div>
                </div>
              )}

              {/* Highlight Promo Voucher Aktif (Auto-Carousel jika > 1 voucher) */}
              {storeStatusInfo.isOpen && currentVoucher && (
                <div className="space-y-2">
                  {currentVoucher.imageUrl ? (
                    <div
                      onClick={() =>
                        activeVouchers.length > 1 &&
                        setActiveVoucherIdx((prev) => (prev + 1) % activeVouchers.length)
                      }
                      className={`max-w-[250px] sm:max-w-[280px] mx-auto rounded-2xl overflow-hidden border border-emerald-200/80 shadow-2xs ${
                        activeVouchers.length > 1 ? 'cursor-pointer' : ''
                      }`}
                    >
                      <img
                        src={currentVoucher.imageUrl}
                        alt={currentVoucher.description || `Promo ${currentVoucher.code}`}
                        className="w-full h-auto object-contain block transition-opacity duration-300"
                      />
                    </div>
                  ) : (
                    <div
                      onClick={() =>
                        activeVouchers.length > 1 &&
                        setActiveVoucherIdx((prev) => (prev + 1) % activeVouchers.length)
                      }
                      className={`rounded-2xl bg-emerald-50/80 border border-emerald-200/80 px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                        activeVouchers.length > 1 ? 'cursor-pointer' : ''
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-7 h-7 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                          <TicketPercent className="w-3.5 h-3.5" />
                        </div>
                        <p className="text-[11px] text-emerald-900 font-medium truncate">
                          {currentVoucher.description ||
                            'Gunakan kode promo untuk hemat lebih banyak!'}
                        </p>
                      </div>
                      <span className="px-2 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-700 text-[10px] font-mono font-semibold tracking-wider shrink-0">
                        {currentVoucher.code}
                      </span>
                    </div>
                  )}

                  {/* Indikator Dots jika voucher aktif lebih dari 1 */}
                  {activeVouchers.length > 1 && (
                    <div className="flex items-center justify-center gap-1.5">
                      {activeVouchers.map((v, idx) => (
                        <button
                          key={v.id || v.code}
                          type="button"
                          aria-label={`Lihat promo ${v.code}`}
                          onClick={() => setActiveVoucherIdx(idx)}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            safeVoucherIdx === idx
                              ? 'w-5 bg-emerald-600'
                              : 'w-1.5 bg-slate-300 hover:bg-slate-400'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {selectedTableOccupant && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <p className="font-semibold">
                      Meja #{formattedSelectedTable} Sedang Terisi
                    </p>
                    <p className="font-normal text-amber-800 mt-0.5">
                      Meja ini sedang aktif digunakan (
                      <span className="font-medium">{selectedTableOccupant.customerName}</span>). Jika kamu duduk
                      bersama di meja ini, silakan lanjutkan pesan atau pilih nomor meja kosong
                      lainnya.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-emerald-600" /> Nama Pemesan
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!storeStatusInfo.isOpen}
                    placeholder="Contoh: Asep Rahman"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full mt-1.5 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white disabled:opacity-60 transition"
                  />
                </div>

                {isLockedByQr ? (
                  <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200 p-3.5 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <QrCode className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[11px] font-medium text-emerald-700">
                          Terdeteksi dari QR Meja
                        </p>
                        <p className="text-sm font-semibold text-slate-900">
                          Meja #{initialTable}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-medium uppercase tracking-wider px-2.5 py-1 rounded-lg bg-white text-emerald-700 border border-emerald-200">
                      Otomatis
                    </span>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                        <Hash className="w-3.5 h-3.5 text-sky-600" /> Nomor Meja (1 –{' '}
                        {totalTables})
                      </label>
                      <div className="flex items-center gap-2 text-[10px] font-medium">
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" /> Kosong
                        </span>
                        <span className="inline-flex items-center gap-1 text-rose-600">
                          <span className="w-2 h-2 rounded-full bg-rose-500" /> Terisi
                        </span>
                      </div>
                    </div>

                    <input
                      type="number"
                      min={1}
                      max={totalTables}
                      required
                      disabled={!storeStatusInfo.isOpen}
                      placeholder={`Ketik nomor meja (1–${totalTables}) atau geser pilihan`}
                      value={manualTable}
                      onChange={(e) => setManualTable(e.target.value)}
                      className="w-full mt-1.5 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:border-emerald-500 focus:bg-white disabled:opacity-60 transition"
                    />

                    <div className="mt-2.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                      <div className="grid grid-rows-2 grid-flow-col gap-2 w-max py-0.5">
                        {allTables.map((num) => {
                          const isSelected =
                            manualTable.padStart(2, '0') === num && manualTable !== '';
                          const isOccupied = Boolean(occupiedMap[num]);

                          return (
                            <button
                              type="button"
                              key={num}
                              disabled={!storeStatusInfo.isOpen}
                              onClick={() => setManualTable(num)}
                              className={`px-3 py-2 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 whitespace-nowrap transition active:scale-95 disabled:opacity-60 cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                                  : isOccupied
                                  ? 'bg-rose-50/70 border-rose-200 text-rose-700 hover:bg-rose-100/70'
                                  : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/50'
                              }`}
                            >
                              <Armchair
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isSelected
                                    ? 'text-white'
                                    : isOccupied
                                    ? 'text-rose-500'
                                    : 'text-amber-500'
                                }`}
                              />
                              <span>Meja {num}</span>
                              {isOccupied && (
                                <span
                                  className={`text-[9px] px-1.5 py-0.2 rounded-md font-medium ${
                                    isSelected
                                      ? 'bg-white/20 text-white'
                                      : 'bg-rose-100 text-rose-700'
                                  }`}
                                >
                                  Terisi
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!storeStatusInfo.isOpen}
                  className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 disabled:text-slate-500 text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-95 transition shadow-xs cursor-pointer"
                >
                  {storeStatusInfo.isOpen ? (
                    <>
                      <span>Buka Daftar Menu</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  ) : isHolidayClosed ? (
                    <>
                      <CalendarOff className="w-4 h-4" />
                      <span>Kafe Sedang Libur</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Kafe Sedang Tutup</span>
                    </>
                  )}
                </button>
              </form>

              <div className="sm:hidden pt-3 border-t border-slate-100 flex items-center justify-center gap-2 text-xs font-normal text-slate-500">
                <Wifi className="w-3.5 h-3.5 text-sky-500" />
                <span>
                  WiFi:{' '}
                  <span className="font-medium text-slate-700">
                    {settings.wifiPassword || 'Free Guest WiFi'}
                  </span>
                </span>
              </div>
            </div>

            {/* 3 Mini Kartu Info Layanan di Bawah Card (Khusus Tampilan HP) */}
            <div className="sm:hidden grid grid-cols-3 gap-2">
              <div className="bg-white border border-slate-200/80 rounded-2xl p-2.5 text-center space-y-1 shadow-2xs">
                <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <QrCode className="w-3.5 h-3.5" />
                </div>
                <p className="text-[10px] font-semibold text-slate-800 leading-tight">
                  QRIS & Tunai
                </p>
                <p className="text-[9px] font-normal text-slate-400">Bayar Praktis</p>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-2.5 text-center space-y-1 shadow-2xs">
                <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                  <BellRing className="w-3.5 h-3.5" />
                </div>
                <p className="text-[10px] font-semibold text-slate-800 leading-tight">
                  Antar ke Meja
                </p>
                <p className="text-[9px] font-normal text-slate-400">Tanpa Antre</p>
              </div>

              <div className="bg-white border border-slate-200/80 rounded-2xl p-2.5 text-center space-y-1 shadow-2xs">
                <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                </div>
                <p className="text-[10px] font-semibold text-slate-800 leading-tight">
                  {cafeRatingSummary.averageRating} / 5.0
                </p>
                <p className="text-[9px] font-normal text-slate-400">
                  {cafeRatingSummary.totalReviews.toLocaleString('id-ID')} Ulasan
                </p>
              </div>
            </div>

            {/* Live Looping Tracking Stepper Alur Pemesanan (Khusus HP) */}
            <div className="sm:hidden bg-white border border-slate-200/80 rounded-3xl p-4 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-800">Alur Pemesanan</span>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  Cepat & Praktis
                </span>
              </div>

              {/* Horizontal Animated Tracking Bar + 3 Node Ikon */}
              <div className="relative pt-1.5">
                <div
                  aria-hidden="true"
                  className="absolute top-6.5 left-11 right-11 h-1 bg-slate-100 rounded-full overflow-hidden"
                >
                  <div
                    style={{ width: progressWidth }}
                    className={`h-full rounded-full transition-all duration-700 ease-out ${progressColor}`}
                  />
                </div>

                <div className="relative grid grid-cols-3 gap-2 text-center">
                  {trackingSteps.map((step, index) => {
                    const Icon = step.icon;
                    const isCurrent = activeTrackStep === index;
                    const isPassed = activeTrackStep > index;

                    return (
                      <div
                        key={step.num}
                        onClick={() => setActiveTrackStep(index)}
                        className="flex flex-col items-center space-y-1.5 cursor-pointer"
                      >
                        <div
                          className={`relative w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                            isCurrent || isPassed ? step.activeBox : step.idleBox
                          }`}
                        >
                          {isCurrent && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 rounded-2xl animate-ping opacity-20 bg-current"
                            />
                          )}
                          <Icon className="w-4 h-4 relative z-10" />
                          <span
                            className={`absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full text-[9px] font-semibold flex items-center justify-center transition-colors duration-500 ${
                              isCurrent ? step.activeBadge : step.idleBadge
                            }`}
                          >
                            {step.num}
                          </span>
                        </div>
                        <div>
                          <p
                            className={`text-[10px] leading-tight transition-colors duration-300 ${
                              isCurrent
                                ? 'font-semibold text-slate-900'
                                : 'font-medium text-slate-600'
                            }`}
                          >
                            {step.title}
                          </p>
                          <p
                            className={`text-[9px] transition-colors duration-300 ${
                              isCurrent ? step.activeSub : 'font-normal text-slate-400'
                            }`}
                          >
                            {step.sub}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Info Aplikasi & Copyright Dinamis */}
      <footer className="mt-auto py-3.5 px-4 text-center space-y-1 border-t border-slate-200/70 bg-white shrink-0">
        <div className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-600">
          <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
          <span className="truncate">
            {settings.cafeName} • {settings.tagline}
          </span>
        </div>
        <p className="text-[10px] text-slate-400 font-normal">
          &copy; {CURRENT_YEAR} {settings.cafeName}. Powered by{' '}
          <span className="font-medium text-emerald-700">{settings.posTitle}</span> — Digital
          Self-Order System
        </p>
      </footer>
    </div>
  );
}