'use client';

import React from 'react';
import { useCafe } from '@/context/CafeContext';
import {
  TrendingUp,
  CheckCircle2,
  Clock,
  Receipt,
  QrCode,
  Wallet,
  BarChart3,
  Armchair,
} from 'lucide-react';

export default function AdminReportsPage() {
  const { orders } = useCafe();

  const activeOrdersCount = orders.filter((o) => o.status !== 'completed').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'completed').length;
  const todayRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  const qrisRevenue = orders
    .filter((o) => o.paymentMethod === 'QRIS')
    .reduce((sum, o) => sum + o.totalPrice, 0);
  const cashRevenue = orders
    .filter((o) => o.paymentMethod === 'Kasir')
    .reduce((sum, o) => sum + o.totalPrice, 0);

  return (
    <div className="space-y-5">
      {/* 3 Kartu Utama */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 font-medium">Total Omzet</p>
            <p className="text-base sm:text-lg font-extrabold text-slate-900">
              Rp {todayRevenue.toLocaleString('id-ID')}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 font-medium">Pesanan Selesai</p>
            <p className="text-base sm:text-lg font-extrabold text-slate-900">
              {completedOrdersCount} Transaksi
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5 shadow-2xs">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 font-medium">Masih Diproses</p>
            <p className="text-base sm:text-lg font-extrabold text-slate-900">
              {activeOrdersCount} Antrean
            </p>
          </div>
        </div>
      </div>

      {/* Rincian Metode Pembayaran & Riwayat Transaksi */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Rincian Metode Pembayaran */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">
                Rincian Pembayaran Shift
              </h2>
              <p className="text-xs text-slate-400">Akumulasi pemasukan QRIS & Kasir Tunai</p>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <span className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-700">
                <QrCode className="w-4 h-4 text-emerald-600" /> Pembayaran QRIS
              </span>
              <span className="font-extrabold text-sm sm:text-base text-slate-900">
                Rp {qrisRevenue.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
              <span className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-700">
                <Wallet className="w-4 h-4 text-amber-600" /> Tunai / Bayar di Kasir
              </span>
              <span className="font-extrabold text-sm sm:text-base text-slate-900">
                Rp {cashRevenue.toLocaleString('id-ID')}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
              <span className="text-xs sm:text-sm font-extrabold text-emerald-900">
                Total Pendapatan Bersih
              </span>
              <span className="font-extrabold text-base sm:text-lg text-emerald-700">
                Rp {todayRevenue.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        </div>

        {/* Log Transaksi Masuk */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 space-y-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">
                Log Transaksi Terbaru
              </h2>
              <p className="text-xs text-slate-400">Daftar pesanan masuk berdasarkan waktu</p>
            </div>
          </div>

          {orders.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">Belum ada transaksi tercatat.</p>
          ) : (
            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
              {orders.map((order) => (
                <div key={order.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-50 text-sky-700 text-xs font-extrabold shrink-0">
                      <Armchair className="w-3 h-3" /> #{order.tableNumber}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {order.customerName}
                      </p>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {order.id} • {order.createdAt} • {order.paymentMethod}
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