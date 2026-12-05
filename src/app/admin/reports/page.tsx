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
    <div className="space-y-5 pb-8">
      <AdminActionFeedback
        feedback={feedback}
        onClose={() => setFeedback(null)}
      />

      {/* HEADER BAR & TOMBOL DIRECT EXPORT EXCEL / PDF */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-extrabold text-slate-900">
              Rekap Pendapatan & Laporan Shift
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mt-0.5">
              <span>{todayDateLabel}</span>
              <span>•</span>
              <span>
                Kasir: <strong className="text-slate-800">{activeCashier}</strong>
              </span>
              <span>•</span>
              <span>
                Manager: <strong className="text-slate-800">{activeManager}</strong>
              </span>
              <Link
                href="/admin/settings"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 text-[11px] font-bold transition"
              >
                <UserCog className="w-3 h-3" />
                Ganti Shift
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-end lg:self-auto">
          <button
            type="button"
            onClick={handleDirectExportExcel}
            className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs active:scale-95 transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>

          <button
            type="button"
            onClick={handleDirectExportPdf}
            className="px-4 py-2.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-xs active:scale-95 transition cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {/* 4 CARD STATISTIK UTAMA */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Total Omzet */}
        <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs hover:border-emerald-300 transition">
          <div className="pointer-events-none absolute -right-6 -top-6 w-24 h-24 rounded-full bg-emerald-500/10 blur-xl" />
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[10px] font-extrabold text-emerald-700">
              {totalOrdersCount} Order
              <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <p className="text-[11px] font-bold text-slate-400">Total Omzet Shift</p>
          <p className="text-base sm:text-xl font-black text-slate-900 tracking-tight mt-0.5 truncate">
            Rp {todayRevenue.toLocaleString('id-ID')}
          </p>
        </div>

        {/* Card 2: Rata-rata per Transaksi */}
        <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs hover:border-violet-300 transition">
          <div className="pointer-events-none absolute -right-6 -top-6 w-24 h-24 rounded-full bg-violet-500/10 blur-xl" />
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <span className="px-2 py-0.5 rounded-full bg-violet-50 border border-violet-200/80 text-[10px] font-extrabold text-violet-700">
              Rata-rata
            </span>
          </div>
          <p className="text-[11px] font-bold text-slate-400">Nilai per Transaksi</p>
          <p className="text-base sm:text-xl font-black text-slate-900 tracking-tight mt-0.5 truncate">
            Rp {averageOrderValue.toLocaleString('id-ID')}
          </p>
        </div>

        {/* Card 3: Pesanan Selesai */}
        <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs hover:border-sky-300 transition">
          <div className="pointer-events-none absolute -right-6 -top-6 w-24 h-24 rounded-full bg-sky-500/10 blur-xl" />
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200/80 text-[10px] font-extrabold text-sky-700">
              {completionRate}% Selesai
            </span>
          </div>
          <p className="text-[11px] font-bold text-slate-400">Pesanan Selesai</p>
          <p className="text-base sm:text-xl font-black text-slate-900 tracking-tight mt-0.5">
            {completedOrdersCount}{' '}
            <span className="text-xs font-bold text-slate-400">Transaksi</span>
          </p>
        </div>

        {/* Card 4: Masih Diproses */}
        <div className="relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs hover:border-amber-300 transition">
          <div className="pointer-events-none absolute -right-6 -top-6 w-24 h-24 rounded-full bg-amber-500/10 blur-xl" />
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-xs shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-[10px] font-extrabold text-amber-700">
              {activeOrdersCount > 0 ? 'Aktif' : 'Kosong'}
            </span>
          </div>
          <p className="text-[11px] font-bold text-slate-400">Masih Diproses</p>
          <p className="text-base sm:text-xl font-black text-slate-900 tracking-tight mt-0.5">
            {activeOrdersCount}{' '}
            <span className="text-xs font-bold text-slate-400">Antrean</span>
          </p>
        </div>
      </div>

      {/* RINCIAN METODE PEMBAYARAN & RIWAYAT TRANSAKSI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Rincian Metode Pembayaran */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">
                  Rincian Pembayaran Shift
                </h2>
                <p className="text-xs text-slate-400">Akumulasi pemasukan QRIS & Kasir Tunai</p>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-extrabold">
              <span className="text-emerald-700">QRIS ({qrisPercent}%)</span>
              <span className="text-amber-700">Tunai ({cashPercent}%)</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
              <div
                style={{ width: `${qrisPercent}%` }}
                className="h-full bg-emerald-500 transition-all duration-500"
              />
              <div
                style={{ width: `${cashPercent}%` }}
                className="h-full bg-amber-400 transition-all duration-500"
              />
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <span className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-700">
                <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <QrCode className="w-4 h-4" />
                </span>
                Pembayaran QRIS
              </span>
              <span className="font-extrabold text-sm sm:text-base text-slate-900">
                Rp {qrisRevenue.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <span className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-700">
                <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </span>
                Tunai / Bayar di Kasir
              </span>
              <span className="font-extrabold text-sm sm:text-base text-slate-900">
                Rp {cashRevenue.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 flex items-center justify-between">
              <span className="text-xs sm:text-sm font-extrabold text-emerald-900">
                Total Pendapatan Bersih
              </span>
              <span className="font-black text-base sm:text-lg text-emerald-700">
                Rp {todayRevenue.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        </div>

        {/* Log Transaksi Masuk */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-4 shadow-2xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">
                  Log Transaksi Terbaru
                </h2>
                <p className="text-xs text-slate-400">Daftar pesanan masuk berdasarkan waktu</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-600 text-[11px] font-extrabold">
              {totalOrdersCount} Riwayat
            </span>
          </div>

          {orders.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-10">
              Belum ada transaksi tercatat.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto pr-1">
              {orders.map((order) => (
                <div key={order.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-50 border border-sky-100 text-sky-700 text-xs font-extrabold shrink-0">
                      <Armchair className="w-3 h-3" /> #{order.tableNumber}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {order.customerName}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {order.id} • {order.orderDate ? `${order.orderDate}, ` : ''}
                        {order.createdAt} • {order.paymentMethod}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm font-extrabold text-emerald-600 shrink-0">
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