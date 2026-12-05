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
} from 'lucide-react';

export default function AdminOrdersPage() {
  const { orders, settings, updateOrderStatus, setTableOccupied } = useCafe();
  const [orderFilter, setOrderFilter] = useState<'incoming' | 'processing' | 'completed'>('incoming');
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  const activeOrders = orders.filter((o) => o.status !== 'completed');
  const occupiedList = settings.occupiedTables || [];

  // Logika filter:
  // - Semua Pesanan ('incoming'): hanya pesanan aktif yang masuk (pending, preparing, ready) — tidak termasuk yang selesai
  // - Diproses ('processing'): pesanan yang sedang diracik / siap antar (preparing, ready)
  // - Selesai ('completed'): arsip pesanan yang sudah selesai
  const displayedOrders = orders.filter((o) => {
    if (orderFilter === 'incoming') return o.status !== 'completed';
    if (orderFilter === 'processing') return o.status === 'preparing' || o.status === 'ready';
    return o.status === 'completed';
  });

  const statusMeta: Record<
    OrderStatus,
    { label: string; badgeBg: string; badgeText: string; icon: React.ElementType }
  > = {
    pending: {
      label: 'Baru Masuk',
      badgeBg: 'bg-amber-50 border-amber-200',
      badgeText: 'text-amber-700',
      icon: Clock,
    },
    preparing: {
      label: 'Diproses',
      badgeBg: 'bg-sky-50 border-sky-200',
      badgeText: 'text-sky-700',
      icon: ChefHat,
    },
    ready: {
      label: 'Siap Antar',
      badgeBg: 'bg-violet-50 border-violet-200',
      badgeText: 'text-violet-700',
      icon: BellRing,
    },
    completed: {
      label: 'Selesai',
      badgeBg: 'bg-emerald-50 border-emerald-200',
      badgeText: 'text-emerald-700',
      icon: CheckCircle2,
    },
  };

  const filterBadges = [
    {
      id: 'incoming' as const,
      label: 'Semua Pesanan',
      icon: Inbox,
      activeStyle: 'bg-sky-600 border-sky-600 text-white shadow-2xs',
      idleIconColor: 'text-sky-600',
    },
    {
      id: 'processing' as const,
      label: 'Diproses',
      icon: ChefHat,
      activeStyle: 'bg-amber-500 border-amber-500 text-white shadow-2xs',
      idleIconColor: 'text-amber-500',
    },
    {
      id: 'completed' as const,
      label: 'Selesai',
      icon: CheckCircle2,
      activeStyle: 'bg-emerald-600 border-emerald-600 text-white shadow-2xs',
      idleIconColor: 'text-emerald-600',
    },
  ];

  return (
    <div className="space-y-4 pb-8">
      {/* Barisan Pill / Badge Filter Ringkas Ala PPOB */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filterBadges.map((tab) => {
          const Icon = tab.icon;
          const isActive = orderFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setOrderFilter(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-extrabold whitespace-nowrap active:scale-95 transition cursor-pointer ${
                isActive
                  ? tab.activeStyle
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : tab.idleIconColor}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {displayedOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 sm:p-16 text-center space-y-2.5">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <ClipboardList className="w-7 h-7" />
          </div>
          <h2 className="font-extrabold text-slate-900 text-sm sm:text-base">
            Belum Ada Pesanan di Kategori Ini
          </h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Pesanan baru dari pelanggan akan langsung masuk secara real-time di halaman ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
          {displayedOrders.map((order) => {
            const meta = statusMeta[order.status];
            const StatusIcon = meta.icon;
            const formattedTable = order.tableNumber.padStart(2, '0');

            // Kursi dianggap terisi jika masih ada pesanan belum selesai ATAU belum dikosongkan kasir
            const hasUnfinishedOrderOnTable = activeOrders.some(
              (o) => o.tableNumber.padStart(2, '0') === formattedTable
            );
            const isSeatStillOccupied =
              hasUnfinishedOrderOnTable || occupiedList.includes(formattedTable);

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 flex flex-col justify-between space-y-4 shadow-2xs"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${
                          isSeatStillOccupied
                            ? 'bg-rose-50 border-rose-200/90 text-rose-700'
                            : 'bg-sky-50 border-sky-200/80 text-sky-700'
                        }`}
                      >
                        <Armchair
                          className={`w-4 h-4 ${
                            isSeatStillOccupied ? 'text-rose-600' : 'text-sky-600'
                          }`}
                        />
                        <span className="text-xs font-extrabold leading-none mt-0.5">
                          #{formattedTable}
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                            {order.customerName}
                          </h3>
                          {isSeatStillOccupied ? (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200/80">
                              Kursi Terisi
                            </span>
                          ) : (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                              Meja Kosong
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {order.id} • {order.createdAt}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold shrink-0 ${meta.badgeBg} ${meta.badgeText}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {meta.label}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div
                        key={item.cartId}
                        className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1"
                      >
                        <div className="flex justify-between gap-2 text-xs sm:text-sm font-bold text-slate-900">
                          <span>
                            {item.qty}x {item.menu.name}
                          </span>
                          <span className="text-slate-600 shrink-0">
                            Rp {((item.menu.price + item.addonPrice) * item.qty).toLocaleString('id-ID')}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {item.variant} • {item.sugarOrSize}
                          {item.addons.length > 0 && ` • +${item.addons.join(', ')}`}
                        </p>
                        {item.notes && (
                          <p className="text-[11px] text-rose-600 font-semibold flex items-center gap-1 bg-rose-50 px-2 py-0.5 rounded-md w-fit">
                            <MessageSquare className="w-3 h-3 shrink-0" /> {item.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                      {order.paymentMethod === 'QRIS' ? (
                        <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Wallet className="w-3.5 h-3.5 text-amber-600" />
                      )}
                      {order.paymentMethod}
                    </span>

                    <p className="text-sm sm:text-base font-extrabold text-emerald-600">
                      Rp {order.totalPrice.toLocaleString('id-ID')}
                    </p>
                  </div>

                  {/* Baris Tombol Aksi: Cetak Struk + Status Pesanan / Kosongkan Meja Terpisah */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReceiptOrder(order)}
                      aria-label="Cetak Struk Thermal"
                      className={`${
                        order.status === 'completed' && !isSeatStillOccupied
                          ? 'w-full py-3'
                          : 'px-3.5 py-3.5'
                      } rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer shrink-0`}
                    >
                      <Printer className="w-4 h-4 text-slate-700" />
                      <span>{order.status === 'completed' ? 'Cetak Struk' : 'Struk'}</span>
                    </button>

                    {order.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'preparing')}
                        className="flex-1 py-3.5 px-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 active:scale-95 transition cursor-pointer"
                      >
                        <ChefHat className="w-4 h-4 shrink-0" />
                        <span>Terima & Buat</span>
                      </button>
                    )}

                    {order.status === 'preparing' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'ready')}
                        className="flex-1 py-3.5 px-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 active:scale-95 transition cursor-pointer"
                      >
                        <BellRing className="w-4 h-4 shrink-0" />
                        <span>Siap Disajikan</span>
                      </button>
                    )}

                    {order.status === 'ready' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'completed')}
                        className="flex-1 py-3.5 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 active:scale-95 transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Selesaikan</span>
                      </button>
                    )}

                    {/* Tombol Terpisah: Kosongkan Kursi Meja saat Tamu Pulang */}
                    {order.status === 'completed' && isSeatStillOccupied && (
                      <button
                        type="button"
                        onClick={() => setTableOccupied(formattedTable, false)}
                        className="flex-1 py-3.5 px-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 shrink-0" />
                        <span>Kosongkan Meja #{formattedTable}</span>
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