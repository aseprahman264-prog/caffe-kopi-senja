'use client';

import React, { useState } from 'react';
import { CartItem } from '@/types/cafe';
import { useCafe } from '@/context/CafeContext';
import {
  X,
  Trash2,
  QrCode,
  Wallet,
  Utensils,
  MessageSquare,
  TicketPercent,
  CheckCircle2,
  Lock,
} from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  tableNumber: string;
  onTableChange: (val: string) => void;
  onRemove: (cartId: string) => void;
  onCheckout: (
    customerName: string,
    paymentMethod: 'QRIS' | 'Kasir',
    voucherCode?: string
  ) => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  tableNumber,
  onTableChange,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const { validateVoucher, storeStatusInfo } = useCafe();
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'Kasir'>('QRIS');
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedCode, setAppliedCode] = useState<string>('');
  const [voucherFeedback, setVoucherFeedback] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const subtotal = cart.reduce(
    (sum, item) => sum + (item.menu.price + item.addonPrice) * item.qty,
    0
  );

  const activePromo = appliedCode ? validateVoucher(appliedCode, subtotal) : null;
  const discountAmount = activePromo?.valid ? activePromo.discountAmount : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const handleApplyVoucher = () => {
    const res = validateVoucher(voucherInput, subtotal);
    setVoucherFeedback({ valid: res.valid, message: res.message });
    if (res.valid && res.voucher) {
      setAppliedCode(res.voucher.code);
    } else {
      setAppliedCode('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeStatusInfo.isOpen) return;
    onCheckout(customerName, paymentMethod, activePromo?.valid ? appliedCode : undefined);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center border-b border-stone-100 pb-3">
          <h2 className="font-extrabold text-lg flex items-center gap-2 text-stone-900">
            <Utensils className="w-5 h-5 text-amber-700" /> Keranjang Pesanan
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-stone-100 text-stone-500 hover:text-stone-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Daftar Item */}
        <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
          {cart.map((item) => (
            <div
              key={item.cartId}
              className="bg-stone-50 border border-stone-200 p-3 rounded-2xl flex justify-between gap-3"
            >
              <div className="space-y-1">
                <p className="font-bold text-sm text-stone-900">
                  {item.qty}x {item.menu.name}
                </p>
                <p className="text-[11px] text-stone-500">
                  {item.variant} • {item.sugarOrSize}
                  {item.addons.length > 0 && ` • +${item.addons.join(', ')}`}
                </p>
                {item.notes && (
                  <p className="text-[11px] text-rose-700 font-medium flex items-center gap-1 bg-rose-50 px-2 py-0.5 rounded-md w-fit">
                    <MessageSquare className="w-3 h-3" /> &ldquo;{item.notes}&rdquo;
                  </p>
                )}
                <p className="text-xs font-extrabold text-amber-800 pt-0.5">
                  Rp {((item.menu.price + item.addonPrice) * item.qty).toLocaleString('id-ID')}
                </p>
              </div>
              <button
                onClick={() => onRemove(item.cartId)}
                className="text-rose-600 hover:bg-rose-50 p-2 rounded-xl h-fit transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 pt-2 border-t border-stone-100">
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="text-xs font-bold text-stone-700">No. Meja</label>
              <input
                type="text"
                required
                value={tableNumber}
                onChange={(e) => onTableChange(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 border border-stone-200 rounded-xl text-sm font-bold text-center bg-stone-50"
              />
            </div>
            <div className="col-span-2">
              <label className="text-xs font-bold text-stone-700">Nama Pemesan</label>
              <input
                type="text"
                required
                placeholder="Masukkan nama kamu..."
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full mt-1 px-3 py-2.5 border border-stone-200 rounded-xl text-sm bg-stone-50"
              />
            </div>
          </div>

          {/* Input Kode Voucher Promo */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
              <TicketPercent className="w-3.5 h-3.5 text-emerald-600" /> Kode Voucher Promo
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                placeholder="Contoh: SENJA10"
                className="flex-1 px-3 py-2 border border-stone-200 rounded-xl text-xs font-bold uppercase tracking-wider bg-stone-50"
              />
              <button
                type="button"
                onClick={handleApplyVoucher}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold transition cursor-pointer"
              >
                Pakai
              </button>
            </div>
            {voucherFeedback && (
              <p
                className={`text-[11px] font-semibold flex items-center gap-1 ${
                  voucherFeedback.valid ? 'text-emerald-700' : 'text-rose-600'
                }`}
              >
                {voucherFeedback.valid && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                <span>{voucherFeedback.message}</span>
              </p>
            )}
          </div>

          <div>
            <label className="text-xs font-bold text-stone-700">Metode Pembayaran</label>
            <div className="grid grid-cols-2 gap-2.5 mt-1.5">
              <button
                type="button"
                onClick={() => setPaymentMethod('QRIS')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-2 transition ${
                  paymentMethod === 'QRIS'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-stone-700 border-stone-200'
                }`}
              >
                <QrCode className="w-4 h-4" /> Bayar QRIS
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('Kasir')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-2 transition ${
                  paymentMethod === 'Kasir'
                    ? 'bg-amber-700 text-white border-amber-700'
                    : 'bg-white text-stone-700 border-stone-200'
                }`}
              >
                <Wallet className="w-4 h-4" /> Bayar di Kasir
              </button>
            </div>
          </div>

          {/* Ringkasan Harga */}
          <div className="rounded-2xl bg-stone-50 border border-stone-200/80 p-3 space-y-1 text-xs">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span className="font-bold">Rp {subtotal.toLocaleString('id-ID')}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>Diskon Voucher ({appliedCode})</span>
                <span>-Rp {discountAmount.toLocaleString('id-ID')}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-extrabold text-stone-900 pt-1 border-t border-stone-200/70">
              <span>Total Bayar</span>
              <span>Rp {finalTotal.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={!storeStatusInfo.isOpen}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-stone-300 disabled:text-stone-500 text-white font-extrabold text-sm rounded-2xl active:scale-95 transition flex items-center justify-center gap-2"
          >
            {storeStatusInfo.isOpen ? (
              <span>Kirim Pesanan • Rp {finalTotal.toLocaleString('id-ID')}</span>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>Pemesanan Sedang Tutup</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}