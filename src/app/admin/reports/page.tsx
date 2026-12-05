'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCafe } from '@/context/CafeContext';
import BrandLoader from '@/components/common/BrandLoader';
import AdminActionFeedback, {
  AdminFeedbackData,
} from '@/components/admin/AdminActionFeedback';
import { downloadShiftExcel } from '@/utils/exportShiftExcel';
import { downloadShiftPdf } from '@/utils/exportShiftPdf';
import {
  TrendingUp,
  CheckCircle2,
  Clock,
  Receipt,
  QrCode,
  Wallet,
  BarChart3,
  Armchair,
  ShoppingBag,
  ArrowUpRight,
  FileSpreadsheet,
  FileText,
  CalendarDays,
  UserCog,
} from 'lucide-react';

export default function AdminReportsPage() {
  const { orders, settings, isHydrated } = useCafe();
  const [feedback, setFeedback] = useState<AdminFeedbackData | null>(null);

  if (!isHydrated) {
    return <BrandLoader subtitle="Memuat Laporan Shift..." />;
  }

  const activeCashier = settings.activeCashier || 'Kasir Utama';
  const activeManager = settings.activeManager || 'Manager Operasional';

  const totalOrdersCount = orders.length;
  const activeOrdersCount = orders.filter((o) => o.status !== 'completed').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'completed').length;

  const todayRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  const averageOrderValue =
    totalOrdersCount > 0 ? Math.round(todayRevenue / totalOrdersCount) : 0;

  const qrisRevenue = orders
    .filter((o) => o.paymentMethod === 'QRIS')
    .reduce((sum, o) => sum + o.totalPrice, 0);
  const cashRevenue = orders
    .filter((o) => o.paymentMethod === 'Kasir')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const qrisPercent =
    todayRevenue > 0 ? Math.round((qrisRevenue / todayRevenue) * 100) : 0;
  const cashPercent =
    todayRevenue > 0 ? Math.max(0, 100 - qrisPercent) : 0;

  const completionRate =
    totalOrdersCount > 0
      ? Math.round((completedOrdersCount / totalOrdersCount) * 100)
      : 0;

  const todayDateLabel = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const buildPayload = () => ({
    orders,
    settings,
    cashierName: activeCashier,
    managerName: activeManager,
    todayDateLabel,
    todayRevenue,
    qrisRevenue,
    cashRevenue,
    qrisPercent,
    cashPercent,
  });

  const handleDirectExportExcel = () => {
    const downloadedName = downloadShiftExcel(buildPayload());
    setFeedback({
      id: Date.now(),
      type: 'success',
      loadingText: 'Membuat Spreadsheet Excel...',
      title: 'File Excel Berhasil Diunduh!',
      message: `File "${downloadedName}" terunduh dengan data Kasir (${activeCashier}) & Manager (${activeManager}).`,
    });
  };

  const handleDirectExportPdf = () => {
    const downloadedName = downloadShiftPdf({
      ...buildPayload(),
      averageOrderValue,
      completedOrdersCount,
      activeOrdersCount,
      completionRate,
    });
    setFeedback({
      id: Date.now(),
      type: 'success',
      loadingText: 'Menyusun & Mengunduh PDF...',
      title: 'File PDF Berhasil Diunduh!',
      message: `Dokumen "${downloadedName}" otomatis terisi penanggung jawab Kasir (${activeCashier}) & Manager (${activeManager}).`,
    });
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-10">
      <AdminActionFeedback
        feedback={feedback}
        onClose={() => setFeedback(null)}
      />

      {/* HEADER BAR & TOMBOL DIRECT EXPORT EXCEL / PDF */}
      <div className="bg-white/95 rounded-3xl border border-slate-200/85 p-3.5 sm:p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-[#0D6E33] flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-semibold text-slate-900 leading-tight">
              Rekap Pendapatan & Laporan Shift
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-normal text-slate-500 mt-1">
              <span>{todayDateLabel}</span>
              <span>&bull;</span>
              <span>
                Kasir: <span className="font-medium text-slate-800">{activeCashier}</span>
              </span>
              <span>&bull;</span>
              <span>
                Manager: <span className="font-medium text-slate-800">{activeManager}</span>
              </span>
              <Link
                href="/admin/settings"
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 hover:bg-emerald-50 border border-slate-200/70 hover:border-emerald-200 text-slate-600 hover:text-emerald-700 text-[11px] font-medium transition"
              >
                <UserCog className="w-3 h-3" />
                <span>Ganti Shift</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDirectExportExcel}
            className="flex-1 sm:flex-initial px-4 py-2 rounded-full bg-[#1E8E3E] hover:bg-[#167330] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
            <span>Export Excel</span>
          </button>

          <button
            type="button"
            onClick={handleDirectExportPdf}
            className="flex-1 sm:flex-initial px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 transition cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* 4 CARD STATISTIK UTAMA */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Total Omzet */}
        <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/85 p-4 sm:p-5 shadow-2xs hover:border-emerald-300 transition">
          <div className="pointer-events-none absolute -right-6 -top-6 w-24 h-24 rounded-full bg-emerald-500/10 blur-xl" />
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-[#0D6E33] to-[#25A244] text-white flex items-center justify-center shadow-2xs shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10px] font-medium text-emerald-700">
              {totalOrdersCount} Order
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <p className="text-[11px] font-medium text-slate-400">Total Omzet Shift</p>
          <p className="text-base sm:text-xl font-semibold text-slate-900 tracking-tight mt-0.5 truncate">
            Rp {todayRevenue.toLocaleString('id-ID')}
          </p>
        </div>

        {/* Card 2: Rata-rata per Transaksi */}
        <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/85 p-4 sm:p-5 shadow-2xs hover:border-violet-300 transition">
          <div className="pointer-events-none absolute -right-6 -top-6 w-24 h-24 rounded-full bg-violet-500/10 blur-xl" />
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-white flex items-center justify-center shadow-2xs shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-violet-50 border border-violet-200/80 text-[10px] font-medium text-violet-700">
              Rata-rata
            </span>
          </div>
          <p className="text-[11px] font-medium text-slate-400">Nilai per Transaksi</p>
          <p className="text-base sm:text-xl font-semibold text-slate-900 tracking-tight mt-0.5 truncate">
            Rp {averageOrderValue.toLocaleString('id-ID')}
          </p>
        </div>

        {/* Card 3: Pesanan Selesai */}
        <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/85 p-4 sm:p-5 shadow-2xs hover:border-sky-300 transition">
          <div className="pointer-events-none absolute -right-6 -top-6 w-24 h-24 rounded-full bg-sky-500/10 blur-xl" />
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-2xs shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200/80 text-[10px] font-medium text-sky-700">
              {completionRate}% Selesai
            </span>
          </div>
          <p className="text-[11px] font-medium text-slate-400">Pesanan Selesai</p>
          <p className="text-base sm:text-xl font-semibold text-slate-900 tracking-tight mt-0.5">
            {completedOrdersCount}{' '}
            <span className="text-xs font-normal text-slate-400">Transaksi</span>
          </p>
        </div>

        {/* Card 4: Masih Diproses */}
        <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/85 p-4 sm:p-5 shadow-2xs hover:border-amber-300 transition">
          <div className="pointer-events-none absolute -right-6 -top-6 w-24 h-24 rounded-full bg-amber-500/10 blur-xl" />
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-2xs shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-[10px] font-medium text-amber-700">
              {activeOrdersCount > 0 ? 'Aktif' : 'Kosong'}
            </span>
          </div>
          <p className="text-[11px] font-medium text-slate-400">Masih Diproses</p>
          <p className="text-base sm:text-xl font-semibold text-slate-900 tracking-tight mt-0.5">
            {activeOrdersCount}{' '}
            <span className="text-xs font-normal text-slate-400">Antrean</span>
          </p>
        </div>
      </div>

      {/* RINCIAN METODE PEMBAYARAN & RIWAYAT TRANSAKSI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Rincian Metode Pembayaran */}
        <div className="bg-white rounded-3xl border border-slate-200/85 p-5 sm:p-6 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-[#0D6E33] flex items-center justify-center shrink-0">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 text-sm sm:text-base">
                  Rincian Pembayaran Shift
                </h2>
                <p className="text-xs font-normal text-slate-400">
                  Akumulasi pemasukan QRIS & Kasir Tunai
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium">
              <span className="text-emerald-700">QRIS ({qrisPercent}%)</span>
              <span className="text-amber-700">Tunai ({cashPercent}%)</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
              <div
                style={{ width: `${qrisPercent}%` }}
                className="h-full bg-[#1E8E3E] transition-all duration-500"
              />
              <div
                style={{ width: `${cashPercent}%` }}
                className="h-full bg-amber-400 transition-all duration-500"
              />
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-center justify-between">
              <span className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700">
                <span className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200/70 text-[#0D6E33] flex items-center justify-center">
                  <QrCode className="w-4 h-4" />
                </span>
                Pembayaran QRIS
              </span>
              <span className="font-semibold text-sm sm:text-base text-slate-900">
                Rp {qrisRevenue.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-100 flex items-center justify-between">
              <span className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700">
                <span className="w-8 h-8 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </span>
                Tunai / Bayar di Kasir
              </span>
              <span className="font-semibold text-sm sm:text-base text-slate-900">
                Rp {cashRevenue.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50/80 border border-emerald-200/90 flex items-center justify-between">
              <span className="text-xs sm:text-sm font-semibold text-emerald-950">
                Total Pendapatan Bersih
              </span>
              <span className="font-semibold text-base sm:text-lg text-[#0D6E33]">
                Rp {todayRevenue.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        </div>

        {/* Log Transaksi Masuk */}
        <div className="bg-white rounded-3xl border border-slate-200/85 p-5 sm:p-6 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 text-sm sm:text-base">
                  Log Transaksi Terbaru
                </h2>
                <p className="text-xs font-normal text-slate-400">
                  Daftar pesanan masuk berdasarkan waktu
                </p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium">
              {totalOrdersCount} Riwayat
            </span>
          </div>

          {orders.length === 0 ? (
            <p className="text-xs font-normal text-slate-400 text-center py-10">
              Belum ada transaksi tercatat.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-1">
              {orders.map((order) => (
                <div key={order.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200/70 text-sky-700 text-xs font-medium shrink-0">
                      <Armchair className="w-3 h-3" /> #{order.tableNumber.padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="text-xs sm:text-sm font-medium text-slate-900 truncate">
                          {order.customerName}
                        </p>
                        {order.paymentMethod === 'QRIS' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#0D6E33] text-[10px] font-medium shrink-0">
                            <QrCode className="w-2.5 h-2.5 text-[#1E8E3E]" />
                            <span>QRIS</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 text-[10px] font-medium shrink-0">
                            <Wallet className="w-2.5 h-2.5 text-amber-600" />
                            <span>Kasir</span>
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                        {order.id} &bull; {order.orderDate ? `${order.orderDate}, ` : ''}
                        {order.createdAt}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-[#0D6E33] shrink-0">
                    Rp {order.totalPrice.toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}