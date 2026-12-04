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
} from 'lucide-react';

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus } = useCafe();
  const [orderFilter, setOrderFilter] = useState<'active' | 'completed' | 'all'>('active');
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  const activeOrders = orders.filter((o) => o.status !== 'completed');
  const completedOrders = orders.filter((o) => o.status === 'completed');

  const displayedOrders = orders.filter((o) => {
    if (orderFilter === 'active') return o.status !== 'completed';
    if (orderFilter === 'completed') return o.status === 'completed';
    return true;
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

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {[
          { id: 'active', label: `Perlu Diproses (${activeOrders.length})` },
          { id: 'completed', label: `Selesai (${completedOrders.length})` },
          { id: 'all', label: `Semua (${orders.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setOrderFilter(tab.id as 'active' | 'completed' | 'all')}
            className={`px-4 py-2.5 rounded-xl text-xs font-extrabold border whitespace-nowrap active:scale-95 transition cursor-pointer ${
              orderFilter === tab.id
                ? 'bg-sky-600 border-sky-600 text-white shadow-2xs'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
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

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 flex flex-col justify-between space-y-4 shadow-2xs"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200/80 text-sky-700 flex flex-col items-center justify-center shrink-0">
                        <Armchair className="w-4 h-4 text-sky-600" />
                        <span className="text-xs font-extrabold leading-none mt-0.5">
                          #{order.tableNumber}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                          {order.customerName}
                        </h3>
                        <p className="text-[11px] text-slate-400 font-mono">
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

                  {/* Baris Tombol Aksi: Cetak Struk + Update Status */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setReceiptOrder(order)}
                      aria-label="Cetak Struk Thermal"
                      className={`${
                        order.status === 'completed' ? 'w-full py-3' : 'px-3.5 py-3.5'
                      } rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold inline-flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer shrink-0`}
                    >
                      <Printer className="w-4 h-4 text-slate-700" />
                      <span>{order.status === 'completed' ? 'Cetak Ulang Struk' : 'Struk'}</span>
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