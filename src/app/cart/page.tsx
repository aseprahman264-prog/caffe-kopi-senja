'use client';

import React, { useState, useMemo } from 'react';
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
  ShoppingCart,
  Plus,
  CheckCircle2,
  MapPin,
  User,
  TicketPercent,
  X,
  Lock,
  CalendarOff,
  AlertCircle,
} from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    customer,
    settings,
    storeStatusInfo,
    isHydrated,
    removeFromCart,
    validateVoucher,
    placeOrder,
  } = useCafe();

  const [paymentMethod, setPaymentMethod] = useState<'QRIS' | 'Kasir'>('QRIS');
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [voucherNotice, setVoucherNotice] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  const activeVouchers = useMemo(
    () => (settings.vouchers || []).filter((v) => v.active),
    [settings.vouchers]
  );

  if (!isHydrated) {
    return <div className="min-h-screen bg-slate-50" />;
  }

  // Jika belum isi form awal, arahkan kembali ke halaman depan
  if (!customer) {
    router.push('/');
    return null;
  }

  const isAdminPreview =
    customer.tableNumber === '00' && customer.name === 'Mode Preview Admin';
  const canOrder = storeStatusInfo.isOpen || isAdminPreview;
  const isHolidayClosed = !storeStatusInfo.isOpen && Boolean(storeStatusInfo.holidayReason);

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + (item.menu.price + item.addonPrice) * item.qty,
    0
  );

  const promoResult = appliedCode ? validateVoucher(appliedCode, subtotal) : null;
  const discountAmount = promoResult?.valid ? promoResult.discountAmount : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const applyCode = (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    setVoucherInput(clean);
    if (!clean) {
      setAppliedCode('');
      setVoucherNotice(null);
      return;
    }
    const res = validateVoucher(clean, subtotal);
    setVoucherNotice({ valid: res.valid, message: res.message });
    if (res.valid && res.voucher) {
      setAppliedCode(res.voucher.code);
    } else {
      setAppliedCode('');
    }
  };

  const handleClearVoucher = () => {
    setVoucherInput('');
    setAppliedCode('');
    setVoucherNotice(null);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canOrder || cart.length === 0) return;
    await placeOrder(paymentMethod, promoResult?.valid ? appliedCode : undefined);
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
              className="w-10 h-10 rounded-2xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900">
                Keranjang Pesanan
              </h1>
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

      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-5">
        {/* Banner Pemberitahuan Jika Kafe Tutup / Libur */}
        {!storeStatusInfo.isOpen && (
          <div
            className={`rounded-2xl border p-3.5 sm:p-4 flex items-start gap-3 ${
              isHolidayClosed
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            {isHolidayClosed ? (
              <CalendarOff className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <Lock className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div className="text-xs sm:text-sm leading-relaxed">
              <p className="font-extrabold">
                {isHolidayClosed
                  ? storeStatusInfo.holidayReason
                  : 'Pemesanan Online Sedang Tutup'}
              </p>
              <p className="opacity-90 mt-0.5">{settings.closedMessage}</p>
            </div>
          </div>
        )}

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-4 shadow-2xs">
            <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <ShoppingCart className="w-8 h-8" />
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
                    <User className="w-3 h-3" /> Pemesan •{' '}
                    <MapPin className="w-3 h-3 text-rose-500" /> Meja {customer.tableNumber}
                  </p>
                  <p className="text-sm sm:text-base font-extrabold text-slate-900">
                    {customer.name}
                  </p>
                </div>
              </div>
              <Link href="/" className="text-xs font-bold text-emerald-600 hover:underline">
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
                          className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-xl shrink-0 transition cursor-pointer"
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
                        Rp{' '}
                        {((item.menu.price + item.addonPrice) * item.qty).toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Card Kode Voucher Promo */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3.5 shadow-2xs">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                  <TicketPercent className="w-4 h-4 text-emerald-600" /> Kode Voucher Promo
                </h2>
                {promoResult?.valid && (
                  <span className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    Terpasang
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                    placeholder="Masukkan kode voucher (misal: SENJA10)"
                    className="w-full pl-3.5 pr-9 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-900 placeholder:text-slate-400 placeholder:font-normal placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                  />
                  {voucherInput && (
                    <button
                      type="button"
                      onClick={handleClearVoucher}
                      aria-label="Hapus kode voucher"
                      className="w-6 h-6 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-600 flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => applyCode(voucherInput)}
                  className="px-4 sm:px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold transition active:scale-95 shrink-0 cursor-pointer"
                >
                  Pakai
                </button>
              </div>

              {/* Pesan Validasi Voucher */}
              {voucherNotice && (
                <div
                  className={`rounded-2xl px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between gap-2 ${
                    voucherNotice.valid
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border border-rose-200 text-rose-700'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {voucherNotice.valid ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span>{voucherNotice.message}</span>
                  </span>
                  {voucherNotice.valid && (
                    <button
                      type="button"
                      onClick={handleClearVoucher}
                      className="text-[11px] font-extrabold text-rose-600 hover:underline shrink-0 cursor-pointer"
                    >
                      Lepas
                    </button>
                  )}
                </div>
              )}

              {/* Daftar Voucher Aktif yang Bisa Langsung Diklik */}
              {activeVouchers.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] font-bold text-slate-400">
                    Promo tersedia (klik untuk langsung pakai):
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeVouchers.map((v) => {
                      const isUsed = appliedCode === v.code && promoResult?.valid;
                      const discountText =
                        v.discountType === 'percent'
                          ? `Diskon ${v.discountValue}%`
                          : `Potongan Rp ${v.discountValue.toLocaleString('id-ID')}`;
                      return (
                        <button
                          key={v.code}
                          type="button"
                          onClick={() => applyCode(v.code)}
                          className={`px-3 py-2 rounded-xl border text-left transition cursor-pointer ${
                            isUsed
                              ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                              : 'bg-emerald-50/60 hover:bg-emerald-50 border-emerald-200/80 text-emerald-950'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-extrabold tracking-wider">
                              {v.code}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.2 rounded-md ${
                                isUsed
                                  ? 'bg-white/20 text-white'
                                  : 'bg-white text-emerald-700 border border-emerald-200'
                              }`}
                            >
                              {discountText}
                            </span>
                          </div>
                          {v.minOrder > 0 && (
                            <p
                              className={`text-[10px] mt-0.5 ${
                                isUsed ? 'text-emerald-100' : 'text-slate-500'
                              }`}
                            >
                              Min. belanja Rp {v.minOrder.toLocaleString('id-ID')}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Peringatan Jika Subtotal Berubah Jadi Kurang dari Minimal Belanja */}
              {appliedCode && promoResult && !promoResult.valid && (
                <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  {promoResult.message}
                </p>
              )}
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
                  className={`py-3.5 px-3 rounded-2xl text-xs sm:text-sm font-bold border flex items-center justify-center gap-2 transition cursor-pointer ${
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
                  className={`py-3.5 px-3 rounded-2xl text-xs sm:text-sm font-bold border flex items-center justify-center gap-2 transition cursor-pointer ${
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
                  <span className="font-semibold text-slate-700">
                    Rp {subtotal.toLocaleString('id-ID')}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Diskon Voucher ({appliedCode})</span>
                    <span>-Rp {discountAmount.toLocaleString('id-ID')}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-500">
                  <span>Biaya Layanan</span>
                  <span className="text-emerald-600 font-semibold">Gratis</span>
                </div>

                <div className="flex justify-between font-extrabold text-base text-slate-900 pt-2 border-t border-slate-100">
                  <span>Total Pembayaran</span>
                  <span className="text-emerald-600">Rp {finalTotal.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>
          </form>
        )}
      </main>

      {/* Bottom Bar Tetap */}
      {cart.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200/80 px-4 py-3 z-40">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] text-slate-400 font-medium">Total Bayar</p>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <p className="text-base sm:text-lg font-extrabold text-slate-900">
                  Rp {finalTotal.toLocaleString('id-ID')}
                </p>
                {discountAmount > 0 && (
                  <span className="text-[11px] text-slate-400 line-through">
                    Rp {subtotal.toLocaleString('id-ID')}
                  </span>
                )}
              </div>
            </div>

            {canOrder ? (
              <button
                type="submit"
                form="checkout-form"
                className="shrink-0 py-3 px-4 sm:px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap active:scale-95 transition cursor-pointer shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Kirim Pesanan</span>
              </button>
            ) : (
              <div className="shrink-0 py-3 px-4 rounded-2xl bg-slate-200 text-slate-600 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap">
                {isHolidayClosed ? (
                  <>
                    <CalendarOff className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Kafe Libur</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Tutup</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}