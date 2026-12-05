'use client';

import React, { useState } from 'react';
import { useCafe } from '@/context/CafeContext';
import { Order, OrderStatus } from '@/types/cafe';
import ThermalReceiptModal from '@/components/admin/ThermalReceiptModal';
import {
  ClipboardList,
  Clock,
  ChefHat,
  BellRing,
  CheckCircle2,
  Wallet,
  QrCode,
  MessageSquare,
  Armchair,
  Printer,
  LogOut,
  Inbox,
  CalendarDays,
} from 'lucide-react';

function formatOrderDate(order: Order): string {
  const extended = order as Order & { date?: string; createdAtDate?: string; timestamp?: string | number };
  const raw = extended.date || extended.createdAtDate || extended.timestamp;
  if (raw) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
    return String(raw);
  }
  return new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function AdminOrdersPage() {
  const { orders, settings, updateOrderStatus, setTableOccupied } = useCafe();
  const [orderFilter, setOrderFilter] = useState<'incoming' | 'processing' | 'completed'>('incoming');
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  const activeOrders = orders.filter((o) => o.status !== 'completed');
  const processingOrdersCount = orders.filter(
    (o) => o.status === 'preparing' || o.status === 'ready'
  ).length;
  const completedOrdersCount = orders.filter((o) => o.status === 'completed').length;
  const occupiedList = settings.occupiedTables || [];

  const displayedOrders = orders.filter((o) => {
    if (orderFilter === 'incoming') return o.status !== 'completed';
    if (orderFilter === 'processing') return o.status === 'preparing' || o.status === 'ready';
    return o.status === 'completed';
  });

  const statusMeta: Record<
    OrderStatus,
    { label: string; badgeBg: string; badgeText: string; iconColor: string; icon: React.ElementType }
  > = {
    pending: {
      label: 'Baru Masuk',
      badgeBg: 'bg-amber-50 border-amber-200/90',
      badgeText: 'text-amber-700',
      iconColor: 'text-amber-500',
      icon: Clock,
    },
    preparing: {
      label: 'Diproses',
      badgeBg: 'bg-sky-50 border-sky-200/90',
      badgeText: 'text-sky-700',
      iconColor: 'text-sky-500',
      icon: ChefHat,
    },
    ready: {
      label: 'Siap Antar',
      badgeBg: 'bg-violet-50 border-violet-200/90',
      badgeText: 'text-violet-700',
      iconColor: 'text-violet-500',
      icon: BellRing,
    },
    completed: {
      label: 'Selesai',
      badgeBg: 'bg-emerald-50 border-emerald-200/90',
      badgeText: 'text-emerald-700',
      iconColor: 'text-emerald-600',
      icon: CheckCircle2,
    },
  };

  const filterBadges = [
    {
      id: 'incoming' as const,
      label: 'Semua Pesanan',
      count: activeOrders.length,
      icon: Inbox,
      activeStyle: 'bg-sky-600 border-sky-600 text-white shadow-2xs',
      idleIconColor: 'text-sky-500',
      idleBadge: 'bg-sky-50 text-sky-700',
    },
    {
      id: 'processing' as const,
      label: 'Diproses',
      count: processingOrdersCount,
      icon: ChefHat,
      activeStyle: 'bg-amber-500 border-amber-500 text-white shadow-2xs',
      idleIconColor: 'text-amber-500',
      idleBadge: 'bg-amber-50 text-amber-700',
    },
    {
      id: 'completed' as const,
      label: 'Selesai',
      count: completedOrdersCount,
      icon: CheckCircle2,
      activeStyle: 'bg-emerald-600 border-emerald-600 text-white shadow-2xs',
      idleIconColor: 'text-emerald-600',
      idleBadge: 'bg-emerald-50 text-emerald-700',
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-5 pb-10">
      {/* Header Kontrol & Ringkasan Status Pesanan (Selaras dengan Halaman Meja) */}
      <div className="bg-white/95 rounded-3xl border border-slate-200/85 p-3.5 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-slate-900 text-sm sm:text-base leading-tight">
              Monitor Antrean Pesanan
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-700 bg-sky-50 border border-sky-200/80 px-2.5 py-0.5 rounded-full">
                <Inbox className="w-3 h-3 text-sky-600 shrink-0" />
                <span>{activeOrders.length} Aktif</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-full">
                <ChefHat className="w-3 h-3 text-amber-500 shrink-0" />
                <span>{processingOrdersCount} Diproses</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                <span>{completedOrdersCount} Selesai</span>
              </span>
            </div>
          </div>
        </div>

        {/* Barisan Pill Filter di Sisi Kanan */}
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {filterBadges.map((tab) => {
            const Icon = tab.icon;
            const isActive = orderFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOrderFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-medium whitespace-nowrap active:scale-95 transition cursor-pointer ${
                  isActive
                    ? tab.activeStyle
                    : 'bg-slate-50/90 border-slate-200/90 text-slate-600 hover:bg-slate-100/80'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive ? 'text-white' : tab.idleIconColor
                  }`}
                />
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold leading-none ${
                    isActive ? 'bg-white/25 text-white' : tab.idleBadge
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {displayedOrders.length === 0 ? (
        <div className="bg-white/95 rounded-3xl border border-slate-200/80 p-12 sm:p-16 text-center space-y-2.5 shadow-2xs">
          <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-500 flex items-center justify-center mx-auto">
            <ClipboardList className="w-7 h-7" />
          </div>
          <h2 className="font-semibold text-slate-900 text-sm sm:text-base">
            Belum Ada Pesanan di Kategori Ini
          </h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Pesanan baru dari pelanggan akan langsung masuk secara real-time di halaman ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayedOrders.map((order) => {
            const meta = statusMeta[order.status];
            const StatusIcon = meta.icon;
            const formattedTable = order.tableNumber.padStart(2, '0');
            const orderDateLabel = formatOrderDate(order);

            const hasUnfinishedOrderOnTable = activeOrders.some(
              (o) => o.tableNumber.padStart(2, '0') === formattedTable
            );
            const isSeatStillOccupied =
              hasUnfinishedOrderOnTable || occupiedList.includes(formattedTable);

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-slate-200/85 p-4 sm:p-5 flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-md hover:border-slate-300/80 transition-all"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Kotak Nomor Meja: Merah solid saat terisi, Hijau kalem saat kosong */}
                      <div
                        className={`w-12 h-12 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${
                          isSeatStillOccupied
                            ? 'bg-rose-600 border-rose-600 text-white shadow-2xs'
                            : 'bg-emerald-50 border-emerald-200/80 text-emerald-700'
                        }`}
                      >
                        <Armchair
                          className={`w-4 h-4 ${
                            isSeatStillOccupied ? 'text-white/95' : 'text-emerald-600'
                          }`}
                        />
                        <span className="text-xs font-semibold leading-none mt-0.5">
                          #{formattedTable}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-semibold text-slate-900 text-sm sm:text-base truncate">
                            {order.customerName}
                          </h3>
                          {isSeatStillOccupied ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-rose-600 text-white shadow-2xs">
                              <Armchair className="w-2.5 h-2.5 text-white shrink-0" />
                              Kursi Terisi
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                              <Armchair className="w-2.5 h-2.5 text-emerald-600 shrink-0" />
                              Meja Kosong
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap text-[11px] text-slate-400 mt-1">
                          <span className="font-mono">{order.id}</span>
                          <span>&bull;</span>
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <CalendarDays className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{orderDateLabel}</span>
                          </span>
                          <span>&bull;</span>
                          <span>{order.createdAt}</span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-medium shrink-0 ${meta.badgeBg} ${meta.badgeText}`}
                    >
                      <StatusIcon className={`w-3 h-3 ${meta.iconColor}`} />
                      {meta.label}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div
                        key={item.cartId}
                        className="p-3 rounded-2xl bg-slate-50/80 border border-slate-100 space-y-1"
                      >
                        <div className="flex justify-between gap-2 text-xs sm:text-sm font-medium text-slate-900">
                          <span>
                            {item.qty}x {item.menu.name}
                          </span>
                          <span className="text-slate-700 shrink-0">
                            Rp {((item.menu.price + item.addonPrice) * item.qty).toLocaleString('id-ID')}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-normal">
                          {item.variant} • {item.sugarOrSize}
                          {item.addons.length > 0 && ` • +${item.addons.join(', ')}`}
                        </p>
                        {item.notes && (
                          <p className="text-[11px] text-amber-800 font-medium flex items-center gap-1 bg-amber-50 border border-amber-200/70 px-2 py-0.5 rounded-md w-fit">
                            <MessageSquare className="w-3 h-3 shrink-0 text-amber-500" /> {item.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full ${
                        order.paymentMethod === 'QRIS'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                          : 'bg-amber-50 text-amber-700 border border-amber-200/70'
                      }`}
                    >
                      {order.paymentMethod === 'QRIS' ? (
                        <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Wallet className="w-3.5 h-3.5 text-amber-600" />
                      )}
                      {order.paymentMethod}
                    </span>

                    <p className="text-sm sm:text-base font-semibold text-emerald-700">
                      Rp {order.totalPrice.toLocaleString('id-ID')}
                    </p>
                  </div>

                  {/* Baris Tombol Aksi */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReceiptOrder(order)}
                      aria-label="Cetak Struk Thermal"
                      className={`${
                        order.status === 'completed' && !isSeatStillOccupied
                          ? 'w-full py-2'
                          : 'px-3 py-2'
                      } rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-medium inline-flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer shrink-0`}
                    >
                      <Printer className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{order.status === 'completed' ? 'Cetak Struk' : 'Struk'}</span>
                    </button>

                    {order.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'preparing')}
                        className="flex-1 py-2 px-3 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 transition cursor-pointer"
                      >
                        <ChefHat className="w-3.5 h-3.5 shrink-0" />
                        <span>Terima & Buat</span>
                      </button>
                    )}

                    {order.status === 'preparing' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'ready')}
                        className="flex-1 py-2 px-3 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 transition cursor-pointer"
                      >
                        <BellRing className="w-3.5 h-3.5 shrink-0" />
                        <span>Siap Disajikan</span>
                      </button>
                    )}

                    {order.status === 'ready' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'completed')}
                        className="flex-1 py-2 px-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Selesaikan</span>
                      </button>
                    )}

                    {order.status === 'completed' && isSeatStillOccupied && (
                      <button
                        type="button"
                        onClick={() => setTableOccupied(formattedTable, false)}
                        className="flex-1 py-2 px-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium flex items-center justify-center gap-1.5 shadow-2xs active:scale-95 transition cursor-pointer whitespace-nowrap"
                      >
                        <LogOut className="w-3.5 h-3.5 shrink-0" />
                        <span>Kosongkan #{formattedTable}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Preview & Cetak Struk Thermal 58mm/80mm */}
      <ThermalReceiptModal
        order={receiptOrder}
        onClose={() => setReceiptOrder(null)}
      />
    </div>
  );
}