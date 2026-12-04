'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCafe } from '@/context/CafeContext';
import { Order } from '@/types/cafe';
import ThermalReceiptModal from '@/components/admin/ThermalReceiptModal';
import {
  TrendingUp,
  Clock,
  CheckCircle2,
  PackageCheck,
  ArrowRight,
  ClipboardList,
  BarChart3,
  Armchair,
  ChefHat,
  BellRing,
  QrCode,
  Wallet,
  Printer,
} from 'lucide-react';

export default function AdminDashboardOverviewPage() {
  const { menus, orders, updateOrderStatus } = useCafe();
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  const activeOrders = orders.filter((o) => o.status !== 'completed');
  const completedOrders = orders.filter((o) => o.status === 'completed');
  const todayRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  const availableMenusCount = menus.filter((m) => m.available).length;
  const outOfStockMenus = menus.filter((m) => !m.available);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* 4 CARD STATISTIK */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-emerald-600 text-white p-3.5 sm:p-5 shadow-xs">
          <TrendingUp className="w-16 h-16 sm:w-24 sm:h-24 text-white/15 absolute -right-2 -bottom-3 sm:-right-3 sm:-bottom-4 pointer-events-none" />
          <div className="relative z-10 space-y-2 sm:space-y-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <p className="text-[11px] sm:text-xs font-semibold text-emerald-100">Total Omzet</p>
              <p className="text-base sm:text-2xl font-extrabold tracking-tight mt-0.5 truncate">
                Rp {todayRevenue.toLocaleString('id-ID')}
              </p>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-amber-500 text-white p-3.5 sm:p-5 shadow-xs">
          <Clock className="w-16 h-16 sm:w-24 sm:h-24 text-white/15 absolute -right-2 -bottom-3 sm:-right-3 sm:-bottom-4 pointer-events-none" />
          <div className="relative z-10 space-y-2 sm:space-y-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center">
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <p className="text-[11px] sm:text-xs font-semibold text-amber-100">Antrean Aktif</p>
              <p className="text-base sm:text-2xl font-extrabold tracking-tight mt-0.5">
                {activeOrders.length} Meja
              </p>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-sky-600 text-white p-3.5 sm:p-5 shadow-xs">
          <CheckCircle2 className="w-16 h-16 sm:w-24 sm:h-24 text-white/15 absolute -right-2 -bottom-3 sm:-right-3 sm:-bottom-4 pointer-events-none" />
          <div className="relative z-10 space-y-2 sm:space-y-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <p className="text-[11px] sm:text-xs font-semibold text-sky-100">Pesanan Selesai</p>
              <p className="text-base sm:text-2xl font-extrabold tracking-tight mt-0.5">
                {completedOrders.length} Order
              </p>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-violet-600 text-white p-3.5 sm:p-5 shadow-xs">
          <PackageCheck className="w-16 h-16 sm:w-24 sm:h-24 text-white/15 absolute -right-2 -bottom-3 sm:-right-3 sm:-bottom-4 pointer-events-none" />
          <div className="relative z-10 space-y-2 sm:space-y-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center">
              <PackageCheck className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <p className="text-[11px] sm:text-xs font-semibold text-violet-100">Menu Ready</p>
              <p className="text-base sm:text-2xl font-extrabold tracking-tight mt-0.5">
                {availableMenusCount}/{menus.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3 KARTU PINTASAN */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <Link
          href="/admin/orders"
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-sky-50 hover:bg-sky-100/80 border border-sky-200/80 p-3 sm:p-5 flex flex-col sm:flex-row items-center sm:justify-between text-center sm:text-left gap-2 transition group"
        >
          <ClipboardList className="hidden sm:block w-20 h-20 text-sky-500/10 absolute -right-2 -bottom-3 pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-2 sm:gap-3.5">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-sky-600 text-white flex items-center justify-center shrink-0">
              <ClipboardList className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h2 className="text-[11px] sm:text-sm font-extrabold text-sky-950 leading-tight">
                Antrean
              </h2>
              <p className="hidden sm:block text-xs text-sky-700 font-medium">
                {activeOrders.length} meja perlu diproses
              </p>
            </div>
          </div>
          <ArrowRight className="hidden sm:block w-4 h-4 text-sky-700 group-hover:translate-x-1 transition relative z-10" />
        </Link>

        <Link
          href="/admin/tables"
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-teal-50 hover:bg-teal-100/80 border border-teal-200/80 p-3 sm:p-5 flex flex-col sm:flex-row items-center sm:justify-between text-center sm:text-left gap-2 transition group"
        >
          <QrCode className="hidden sm:block w-20 h-20 text-teal-500/10 absolute -right-2 -bottom-3 pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-2 sm:gap-3.5">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <QrCode className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h2 className="text-[11px] sm:text-sm font-extrabold text-teal-950 leading-tight">
                QR & Meja
              </h2>
              <p className="hidden sm:block text-xs text-teal-700 font-medium">
                Monitor kosong/terisi & cetak QR
              </p>
            </div>
          </div>
          <ArrowRight className="hidden sm:block w-4 h-4 text-teal-700 group-hover:translate-x-1 transition relative z-10" />
        </Link>

        <Link
          href="/admin/reports"
          className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 p-3 sm:p-5 flex flex-col sm:flex-row items-center sm:justify-between text-center sm:text-left gap-2 transition group"
        >
          <BarChart3 className="hidden sm:block w-20 h-20 text-amber-500/10 absolute -right-2 -bottom-3 pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-2 sm:gap-3.5">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h2 className="text-[11px] sm:text-sm font-extrabold text-amber-950 leading-tight">
                Laporan
              </h2>
              <p className="hidden sm:block text-xs text-amber-700 font-medium">
                Rekap QRIS & Kasir Tunai
              </p>
            </div>
          </div>
          <ArrowRight className="hidden sm:block w-4 h-4 text-amber-700 group-hover:translate-x-1 transition relative z-10" />
        </Link>
      </div>

      {/* Ringkasan Antrean Pesanan Aktif Terbaru */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-4 sm:p-6 space-y-3.5 sm:space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
              Antrean Pesanan Terbaru
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400">
              Pesanan meja yang sedang berjalan saat ini ({outOfStockMenus.length} menu habis)
            </p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs font-extrabold text-emerald-600 hover:underline flex items-center gap-1"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {activeOrders.length === 0 ? (
          <div className="py-8 sm:py-10 text-center space-y-1.5 border border-dashed border-slate-200 rounded-2xl">
            <p className="text-xs sm:text-sm font-bold text-slate-600">Tidak ada antrean aktif saat ini</p>
            <p className="text-[11px] text-slate-400">Semua pesanan pelanggan sudah selesai disajikan.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {activeOrders.slice(0, 4).map((order) => (
              <div
                key={order.id}
                className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-sky-50 border border-sky-100 text-sky-700 flex flex-col items-center justify-center shrink-0">
                    <Armchair className="w-3.5 h-3.5 text-sky-600" />
                    <span className="text-[11px] sm:text-xs font-extrabold leading-none mt-0.5">
                      #{order.tableNumber}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                        {order.customerName}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 shrink-0">
                        {order.paymentMethod === 'QRIS' ? (
                          <QrCode className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Wallet className="w-3 h-3 text-amber-600" />
                        )}
                        {order.paymentMethod}
                      </span>
                    </div>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">
                      {order.items.map((i) => `${i.qty}x ${i.menu.name}`).join(', ')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2">
                  <span className="text-xs sm:text-sm font-extrabold text-emerald-600 mr-1">
                    Rp {order.totalPrice.toLocaleString('id-ID')}
                  </span>

                  {/* Tombol Cetak Struk Thermal */}
                  <button
                    type="button"
                    onClick={() => setReceiptOrder(order)}
                    aria-label="Cetak Struk"
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 active:scale-95 transition cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                  </button>

                  {order.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'preparing')}
                      className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
                    >
                      <ChefHat className="w-3.5 h-3.5" />
                      <span>Proses</span>
                    </button>
                  )}

                  {order.status === 'preparing' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'ready')}
                      className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
                    >
                      <BellRing className="w-3.5 h-3.5" />
                      <span>Siap Antar</span>
                    </button>
                  )}

                  {order.status === 'ready' && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, 'completed')}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Selesai</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Preview & Cetak Struk Thermal 58mm/80mm */}
      <ThermalReceiptModal
        order={receiptOrder}
        onClose={() => setReceiptOrder(null)}
      />
    </div>
  );
}