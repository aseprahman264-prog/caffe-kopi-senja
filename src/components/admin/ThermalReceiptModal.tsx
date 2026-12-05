'use client';

import React, { useState } from 'react';
import { Order } from '@/types/cafe';
import { useCafe } from '@/context/CafeContext';
import { Printer, X, ReceiptText } from 'lucide-react';

interface ThermalReceiptModalProps {
  order: Order | null;
  onClose: () => void;
}

export default function ThermalReceiptModal({ order, onClose }: ThermalReceiptModalProps) {
  const { settings } = useCafe();
  const [paperSize, setPaperSize] = useState<'58mm' | '80mm'>('58mm');

  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <style jsx global>{`
        @media print {
          @page {
            margin: 0;
            size: ${paperSize} auto;
          }
          body * {
            visibility: hidden;
          }
          #thermal-receipt-area,
          #thermal-receipt-area * {
            visibility: visible;
          }
          #thermal-receipt-area {
            position: fixed;
            left: 0;
            top: 0;
            width: ${paperSize};
            padding: 8px 10px;
            background: #ffffff !important;
            color: #000000 !important;
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>

      <div className="bg-white rounded-3xl border border-slate-200/90 max-w-md w-full overflow-hidden shadow-2xl">
        {/* Header Modal */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
              <ReceiptText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">Preview Struk Thermal</h3>
              <p className="text-[11px] font-normal text-slate-400">
                Siap cetak ke printer kasir Bluetooth / USB
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup preview struk"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-600 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pilihan Lebar Kertas Thermal */}
        <div className="px-5 pt-4 flex items-center justify-center gap-2">
          {(['58mm', '80mm'] as const).map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setPaperSize(size)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
                paperSize === size
                  ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Kertas {size}
            </button>
          ))}
        </div>

        {/* Area Preview Struk */}
        <div className="p-5 flex justify-center bg-[#F4F7F4] my-3 mx-5 rounded-2xl border border-slate-200/70 max-h-[60vh] overflow-y-auto">
          <div
            id="thermal-receipt-area"
            style={{ width: paperSize === '58mm' ? '230px' : '305px' }}
            className="bg-white p-4 shadow-xs border border-slate-200 font-mono text-[11px] leading-relaxed text-slate-900"
          >
            <div className="text-center border-b border-dashed border-slate-400 pb-2.5 mb-2.5 space-y-0.5">
              {settings.logoUrl && (
                <img
                  src={settings.logoUrl}
                  alt={settings.cafeName}
                  className="w-10 h-10 object-cover rounded-lg mx-auto mb-1 grayscale contrast-125"
                />
              )}
              <p className="font-bold text-xs uppercase tracking-tight">{settings.cafeName}</p>
              <p className="text-[10px] text-slate-600">{settings.tagline}</p>
            </div>

            <div className="border-b border-dashed border-slate-400 pb-2 mb-2.5 space-y-0.5 text-[10px]">
              <div className="flex justify-between">
                <span>No. Order</span>
                <span className="font-bold">{order.id}</span>
              </div>
              <div className="flex justify-between">
                <span>Meja / Tamu</span>
                <span className="font-bold">
                  Meja {order.tableNumber} ({order.customerName})
                </span>
              </div>
              <div className="flex justify-between">
                <span>Waktu</span>
                <span>{order.createdAt}</span>
              </div>
              <div className="flex justify-between">
                <span>Pembayaran</span>
                <span className="font-bold">{order.paymentMethod}</span>
              </div>
            </div>

            <div className="border-b border-dashed border-slate-400 pb-2.5 mb-2.5 space-y-2">
              {order.items.map((item, i) => {
                const subtotal = (item.menu.price + item.addonPrice) * item.qty;
                return (
                  <div key={i} className="space-y-0.5">
                    <div className="flex justify-between font-bold">
                      <span>
                        {item.qty}x {item.menu.name}
                      </span>
                      <span>{subtotal.toLocaleString('id-ID')}</span>
                    </div>
                    <p className="text-[9px] text-slate-600 pl-3">
                      {item.variant} • {item.sugarOrSize}
                    </p>
                    {item.addons.length > 0 && (
                      <p className="text-[9px] text-slate-600 pl-3">
                        + {item.addons.join(', ')}
                      </p>
                    )}
                    {item.notes && (
                      <p className="text-[9px] font-bold pl-3">
                        *Catatan: {item.notes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="space-y-1 border-b border-dashed border-slate-400 pb-2.5 mb-2.5">
              <div className="flex justify-between text-xs font-extrabold">
                <span>TOTAL BAYAR</span>
                <span>Rp {order.totalPrice.toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="text-center text-[10px] space-y-0.5 text-slate-700">
              <p>Free WiFi: {settings.wifiPassword}</p>
              <p className="font-bold pt-1">Terima kasih atas kunjungan Anda!</p>
            </div>
          </div>
        </div>

        {/* Footer Tombol Cetak */}
        <div className="px-5 py-4 border-t border-slate-100 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-medium transition cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="px-5 py-2 rounded-full bg-[#1E8E3E] hover:bg-[#167330] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 active:scale-95 transition shadow-2xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak Struk ({paperSize})</span>
          </button>
        </div>
      </div>
    </div>
  );
}