'use client';

import React, { useState } from 'react';
import { CartItem } from '@/types/cafe';
import { X, Trash2, QrCode, Wallet, Utensils, MessageSquare } from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  tableNumber: string;
  onTableChange: (val: string) => void;
  onRemove: (cartId: string) => void;
  onCheckout: (customerName: string, paymentMethod: 'QRIS' | 'Kasir') => void;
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
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'Kasir'>('QRIS');

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + (item.menu.price + item.addonPrice) * item.qty, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCheckout(customerName, paymentMethod);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 space-y-4 max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="flex justify-between items-center border-b border-stone-100 pb-3">
          <h2 className="font-extrabold text-lg flex items-center gap-2 text-stone-900">
            <Utensils className="w-5 h-5 text-amber-700" /> Keranjang Pesanan
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-full bg-stone-100 text-stone-500 hover:text-stone-800">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Daftar Item */}
        <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
          {cart.map((item) => (
            <div key={item.cartId} className="bg-stone-50 border border-stone-200 p-3 rounded-2xl flex justify-between gap-3">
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

          <button
            type="submit"
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm rounded-2xl active:scale-95 transition"
          >
            Kirim Pesanan • Rp {subtotal.toLocaleString('id-ID')}
          </button>
        </form>
      </div>
    </div>
  );
}