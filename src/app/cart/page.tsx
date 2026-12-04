'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCafe } from '@/context/CafeContext';
import {
  ArrowLeft,
  Trash2,
  QrCode,
  Wallet,
  Utensils,
  MessageSquare,
  ShoppingBag,
  Plus,
  CheckCircle2,
  MapPin,
  User,
} from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const { cart, customer, isHydrated, removeFromCart, placeOrder } = useCafe();
  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'Kasir'>('QRIS');

  if (!isHydrated) {
    return <div className="min-h-screen bg-slate-50" />;
  }

  // Jika belum isi form awal, arahkan kembali ke halaman depan
  if (!customer) {
    router.push('/');
    return null;
  }

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + (item.menu.price + item.addonPrice) * item.qty, 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    placeOrder(paymentMethod);
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-slate-50/70 pb-32">
      {/* Top Navbar Halaman Keranjang */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="w-10 h-10 rounded-2xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900">Keranjang Pesanan</h1>
              <p className="text-[11px] text-slate-400">
                {totalQty > 0 ? `${totalQty} item siap dipesan` : 'Keranjang masih kosong'}
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 rounded-xl border border-emerald-200 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Menu</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-5">
        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-4 shadow-2xs">
            <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-slate-900">Keranjangmu Masih Kosong</h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Yuk pilih kopi, minuman segar, atau camilan favoritmu terlebih dahulu!
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold transition"
            >
              Lihat Daftar Menu
            </Link>
          </div>
        ) : (
          <form id="checkout-form" onSubmit={handleCheckout} className="space-y-5">
            {/* Info Pemesan dari Form Awal */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 flex items-center justify-between gap-3 shadow-2xs">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center font-extrabold text-sm">
                  #{customer.tableNumber}
                </div>
                <div>
                  <p className="text-xs text-slate-400 flex items-center gap-1">
                    <User className="w-3 h-3" /> Pemesan • <MapPin className="w-3 h-3 text-rose-500" /> Meja {customer.tableNumber}
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-slate-900">{customer.name}</p>
                </div>
              </div>
              <Link
                href="/"
                className="text-xs font-bold text-emerald-600 hover:underline"
              >
                Tersimpan
              </Link>
            </div>

            {/* Daftar Menu yang Dipilih */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3.5 shadow-2xs">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                <Utensils className="w-4 h-4 text-emerald-600" /> Daftar Pesanan ({totalQty} Item)
              </h2>

              <div className="divide-y divide-slate-100">
                {cart.map((item) => (
                  <div key={item.cartId} className="py-3.5 first:pt-1 last:pb-1 flex gap-3.5">
                    <img
                      src={item.menu.image}
                      alt={item.menu.name}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover bg-slate-100 shrink-0"
                    />

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                          {item.qty}x {item.menu.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartId)}
                          aria-label="Hapus item"
                          className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-xl shrink-0 transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-[11px] sm:text-xs text-slate-500">
                        {item.variant} • {item.sugarOrSize}
                        {item.addons.length > 0 && ` • +${item.addons.join(', ')}`}
                      </p>

                      {item.notes && (
                        <p className="text-[11px] text-rose-600 font-medium flex items-center gap-1 bg-rose-50 px-2 py-0.5 rounded-md w-fit">
                          <MessageSquare className="w-3 h-3 shrink-0" /> &ldquo;{item.notes}&rdquo;
                        </p>
                      )}

                      <p className="text-xs sm:text-sm font-extrabold text-emerald-600 pt-0.5">
                        Rp {((item.menu.price + item.addonPrice) * item.qty).toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Metode Pembayaran & Rincian */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-4 shadow-2xs">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                Metode Pembayaran
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('QRIS')}
                  className={`py-3.5 px-3 rounded-2xl text-xs sm:text-sm font-bold border flex items-center justify-center gap-2 transition ${
                    paymentMethod === 'QRIS'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <QrCode className="w-4 h-4" /> Bayar QRIS
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Kasir')}
                  className={`py-3.5 px-3 rounded-2xl text-xs sm:text-sm font-bold border flex items-center justify-center gap-2 transition ${
                    paymentMethod === 'Kasir'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Wallet className="w-4 h-4" /> Bayar di Kasir
                </button>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal ({totalQty} item)</span>
                  <span>Rp {subtotal.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Biaya Layanan</span>
                  <span className="text-emerald-600 font-semibold">Gratis</span>
                </div>
                <div className="flex justify-between font-extrabold text-base text-slate-900 pt-2 border-t border-slate-100">
                  <span>Total Pembayaran</span>
                  <span className="text-emerald-600">Rp {subtotal.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </main>

      {/* Bottom Bar Tetap */}
      {cart.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200/80 p-3.5 z-40">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] text-slate-400 font-medium">Total Bayar</p>
              <p className="text-base sm:text-lg font-extrabold text-slate-900">
                Rp {subtotal.toLocaleString('id-ID')}
              </p>
            </div>
            <button
              type="submit"
              form="checkout-form"
              className="flex-1 max-w-xs py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-95 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Kirim Pesanan</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}