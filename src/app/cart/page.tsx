'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCafe } from '@/context/CafeContext';
import {
  ArrowLeft,
  QrCode,
  MessageSquare,
  ShoppingCart,
  Plus,
  Minus,
  MapPin,
  TicketPercent,
  X,
  Lock,
  CalendarOff,
  AlertCircle,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Check,
  ThumbsUp,
  BadgePercent,
  Store,
  FileText,
  Smartphone,
  Banknote,
  CreditCard,
  ShieldCheck,
  Utensils,
} from 'lucide-react';

interface PaymentOptionItem {
  id: string;
  label: string;
  sub: string;
  method: 'QRIS' | 'Kasir';
  group: 'instan' | 'kasir';
  badgeText: string;
  badgeColor: string;
}

const PAYMENT_OPTIONS: PaymentOptionItem[] = [
  {
    id: 'qris-all',
    label: 'QRIS All Payment',
    sub: 'GoPay, OVO, DANA, ShopeePay & Mobile Banking',
    method: 'QRIS',
    group: 'instan',
    badgeText: 'QRIS',
    badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    id: 'qris-ewallet',
    label: 'Dompet Digital (GoPay / OVO / DANA)',
    sub: 'Scan QR cepat langsung dari aplikasi e-wallet',
    method: 'QRIS',
    group: 'instan',
    badgeText: 'E-Wallet',
    badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  {
    id: 'kasir-tunai',
    label: 'Bayar Tunai di Kasir',
    sub: 'Lakukan pembayaran tunai di meja kasir',
    method: 'Kasir',
    group: 'kasir',
    badgeText: 'Tunai',
    badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    id: 'kasir-debit',
    label: 'Kartu Debit / Kredit (EDC Kasir)',
    sub: 'Tap atau gesek kartu di mesin EDC kasir',
    method: 'Kasir',
    group: 'kasir',
    badgeText: 'EDC',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
];

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    customer,
    settings,
    storeStatusInfo,
    isHydrated,
    addToCart,
    removeFromCart,
    validateVoucher,
    placeOrder,
  } = useCafe();

  const [selectedPaymentId, setSelectedPaymentId] = useState<string>('qris-all');
  const [tempPaymentId, setTempPaymentId] = useState<string>('qris-all');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<{ instan: boolean; kasir: boolean }>({
    instan: true,
    kasir: true,
  });

  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [orderNote, setOrderNote] = useState('');

  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [voucherNotice, setVoucherNotice] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);

  const activePaymentOption = useMemo(
    () => PAYMENT_OPTIONS.find((opt) => opt.id === selectedPaymentId) || PAYMENT_OPTIONS[0],
    [selectedPaymentId]
  );

  // Kelompokkan item identik agar tombol + / - bekerja mulus menambah & mengurangi jumlah
  const groupedCart = useMemo(() => {
    const groups: Array<{
      key: string;
      sample: (typeof cart)[number];
      cartIds: string[];
      totalQty: number;
    }> = [];

    cart.forEach((item) => {
      const addonsKey = [...item.addons].sort().join('|');
      const key = `${item.menu.id}__${item.variant}__${item.sugarOrSize}__${addonsKey}__${item.notes || ''}`;
      const existing = groups.find((g) => g.key === key);
      if (existing) {
        existing.cartIds.push(item.cartId);
        existing.totalQty += item.qty;
      } else {
        groups.push({
          key,
          sample: item,
          cartIds: [item.cartId],
          totalQty: item.qty,
        });
      }
    });

    return groups;
  }, [cart]);

  const activeVouchers = useMemo(
    () => (settings.vouchers || []).filter((v) => v.active),
    [settings.vouchers]
  );

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + (item.menu.price + item.addonPrice) * item.qty,
    0
  );

  const { eligibleVouchers, ineligibleVouchers, bestVoucherCode } = useMemo(() => {
    const eligible: Array<{
      voucher: (typeof activeVouchers)[number];
      discount: number;
    }> = [];
    const ineligible: Array<{
      voucher: (typeof activeVouchers)[number];
      shortfall: number;
    }> = [];

    activeVouchers.forEach((v) => {
      if (subtotal >= v.minOrder) {
        const discount =
          v.discountType === 'percent'
            ? Math.round((subtotal * v.discountValue) / 100)
            : Math.min(subtotal, v.discountValue);
        eligible.push({ voucher: v, discount });
      } else {
        ineligible.push({
          voucher: v,
          shortfall: Math.max(0, v.minOrder - subtotal),
        });
      }
    });

    eligible.sort((a, b) => b.discount - a.discount);

    return {
      eligibleVouchers: eligible,
      ineligibleVouchers: ineligible,
      bestVoucherCode: eligible[0]?.voucher.code || '',
    };
  }, [activeVouchers, subtotal]);

  if (!isHydrated) {
    return <div className="min-h-screen bg-white" />;
  }

  if (!customer) {
    router.push('/');
    return null;
  }

  const isAdminPreview =
    customer.tableNumber === '00' && customer.name === 'Mode Preview Admin';
  const canOrder = storeStatusInfo.isOpen || isAdminPreview;
  const isHolidayClosed = !storeStatusInfo.isOpen && Boolean(storeStatusInfo.holidayReason);

  const promoResult = appliedCode ? validateVoucher(appliedCode, subtotal) : null;
  const discountAmount = promoResult?.valid ? promoResult.discountAmount : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);
  const hasAppliedVoucher = Boolean(appliedCode && promoResult?.valid && discountAmount > 0);

  const handleIncreaseGroupQty = (group: (typeof groupedCart)[number]) => {
    const { sample } = group;
    addToCart({
      menu: sample.menu,
      qty: 1,
      variant: sample.variant,
      sugarOrSize: sample.sugarOrSize,
      addons: sample.addons,
      addonPrice: sample.addonPrice,
      notes: sample.notes,
    });
  };

  const handleDecreaseGroupQty = (group: (typeof groupedCart)[number]) => {
    const targetCartId = group.cartIds[group.cartIds.length - 1];
    const targetItem = cart.find((c) => c.cartId === targetCartId);
    if (!targetItem) return;

    removeFromCart(targetItem.cartId);
    if (targetItem.qty > 1) {
      addToCart({
        menu: targetItem.menu,
        qty: targetItem.qty - 1,
        variant: targetItem.variant,
        sugarOrSize: targetItem.sugarOrSize,
        addons: targetItem.addons,
        addonPrice: targetItem.addonPrice,
        notes: targetItem.notes,
      });
    }
  };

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

  const handleToggleVoucherCard = (code: string) => {
    if (appliedCode === code && promoResult?.valid) {
      setAppliedCode('');
      setVoucherInput('');
      setVoucherNotice(null);
    } else {
      applyCode(code);
    }
  };

  const handleClearVoucher = () => {
    setVoucherInput('');
    setAppliedCode('');
    setVoucherNotice(null);
  };

  const openPaymentDrawer = () => {
    setTempPaymentId(selectedPaymentId);
    setIsPaymentModalOpen(true);
  };

  const confirmPaymentSelection = () => {
    setSelectedPaymentId(tempPaymentId);
    setIsPaymentModalOpen(false);
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canOrder || cart.length === 0) return;
    await placeOrder(
      activePaymentOption.method,
      promoResult?.valid ? appliedCode : undefined
    );
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-slate-100/80 text-slate-900 pb-36">
      {/* Header Atas Persis Referensi (Panah Kiri + Meja & Nama Pemesan + Info Hijau) */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-100">
        <div className="max-w-lg mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Kembali"
              className="p-1 -ml-1 rounded-full hover:bg-slate-100 text-slate-800 transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600/15 shrink-0" />
                <p className="text-[13px] font-semibold text-slate-900 truncate">
                  Meja #{customer.tableNumber}, {customer.name}
                </p>
              </div>
              <p className="text-[11px] font-medium text-emerald-600 flex items-center gap-1 pl-5 mt-0.5">
                <Utensils className="w-3 h-3 shrink-0" />
                <span>Gratis Antar ke meja untuk pesanan ini</span>
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="text-[11px] font-semibold text-emerald-600 hover:bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 transition shrink-0"
          >
            + Menu
          </Link>
        </div>
      </header>

      <main className="max-w-lg mx-auto space-y-2">
        {/* Banner Pemberitahuan Jika Kafe Tutup / Libur */}
        {!storeStatusInfo.isOpen && (
          <div
            className={`px-4 py-3 flex items-start gap-2.5 ${
              isHolidayClosed
                ? 'bg-amber-50 border-b border-amber-200 text-amber-950'
                : 'bg-rose-50 border-b border-rose-200 text-rose-950'
            }`}
          >
            {isHolidayClosed ? (
              <CalendarOff className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <Lock className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div className="text-xs leading-relaxed">
              <p className="font-semibold">
                {isHolidayClosed
                  ? storeStatusInfo.holidayReason
                  : 'Pemesanan Online Sedang Tutup'}
              </p>
              <p className="opacity-90 mt-0.5">{settings.closedMessage}</p>
            </div>
          </div>
        )}

        {cart.length === 0 ? (
          <div className="bg-white p-10 text-center space-y-3.5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <ShoppingCart className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-slate-900">
                Keranjangmu Masih Kosong
              </h2>
              <p className="text-xs text-slate-500">
                Yuk pilih kopi, minuman segar, atau camilan favoritmu terlebih dahulu!
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
            >
              Lihat Daftar Menu
            </Link>
          </div>
        ) : (
          <form id="checkout-form" onSubmit={handleCheckout} className="space-y-2">
            {/* Section 1: Toko & Item Pesanan dengan Kontrol - 1 + */}
            <section className="bg-white px-4 py-3.5 space-y-3">
              {/* Badge Kafe */}
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-semibold">
                  <Store className="w-2.5 h-2.5" /> Official Cafe
                </span>
                <span className="text-xs font-semibold text-slate-900">
                  {settings.cafeName}
                </span>
              </div>

              {/* Daftar Item */}
              <div className="divide-y divide-slate-100">
                {groupedCart.map((group) => {
                  const { sample: item, totalQty: itemQty } = group;
                  const unitPrice = item.menu.price + item.addonPrice;

                  return (
                    <div key={group.key} className="py-3 first:pt-0 last:pb-0 flex gap-3">
                      <img
                        src={item.menu.image}
                        alt={item.menu.name}
                        className="w-18 h-18 rounded-xl object-cover bg-slate-100 border border-slate-100 shrink-0"
                      />

                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-normal text-slate-900 line-clamp-1">
                          {item.menu.name}
                        </p>

                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {item.variant}, {item.sugarOrSize}
                          {item.addons.length > 0 && `, +${item.addons.join(', ')}`}
                        </p>

                        <div className="mt-1">
                          <span className="inline-block px-1.5 py-0.5 rounded border border-emerald-200 bg-emerald-50/60 text-[10px] font-medium text-emerald-700">
                            {item.notes ? `Catatan: ${item.notes}` : 'Racikan segar barista'}
                          </span>
                        </div>

                        {/* Baris Harga & Tombol Stepper - 1 + Persis Gambar */}
                        <div className="flex items-end justify-between gap-2 pt-2">
                          <div>
                            <p className="text-[13px] font-bold text-slate-900">
                              Rp{(unitPrice * itemQty).toLocaleString('id-ID')}
                            </p>
                          </div>

                          {/* Stepper - 1 + */}
                          <div className="inline-flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden">
                            <button
                              type="button"
                              onClick={() => handleDecreaseGroupQty(group)}
                              aria-label="Kurangi jumlah"
                              className="w-7 h-7 flex items-center justify-center text-slate-500 hover:bg-slate-50 active:bg-slate-100 transition cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-medium text-slate-800 select-none">
                              {itemQty}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleIncreaseGroupQty(group)}
                              aria-label="Tambah jumlah"
                              className="w-7 h-7 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 active:bg-emerald-100 transition cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Box Hijau Layanan Antar Meja (Mirip Box Gratis Ongkir Pengiriman Standar) */}
              <div className="rounded-xl bg-emerald-50/75 border border-emerald-200/70 px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold italic text-emerald-700 uppercase">
                      GRATIS ANTAR
                    </span>
                    <span className="text-xs font-semibold text-slate-900">
                      Saji ke meja
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Estimasi saji 5 – 12 menit ke Meja #{customer.tableNumber}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] text-slate-400 line-through">Rp5.000</span>
                  <span className="text-xs font-bold text-slate-900">Rp0</span>
                </div>
              </div>

              {/* Baris Jaminan / Kebersihan (Mirip Baris Asuransi Pengiriman) */}
              <div className="flex items-center justify-between text-xs py-0.5">
                <span className="flex items-center gap-2 text-slate-700">
                  <ShieldCheck className="w-4 h-4 text-slate-600 shrink-0" />
                  <span className="underline decoration-dotted underline-offset-4">
                    Jaminan Higienis & Hangat
                  </span>
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-slate-700">Rp0</span>
                  <span className="w-4 h-4 rounded bg-emerald-600 text-white flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                </div>
              </div>

              {/* Baris "Kasih catatan" */}
              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNoteOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between text-xs text-slate-600 py-0.5 cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">
                      {orderNote ? `Catatan: ${orderNote}` : 'Kasih catatan'}
                    </span>
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      isNoteOpen ? 'rotate-90' : ''
                    }`}
                  />
                </button>

                {isNoteOpen && (
                  <div className="mt-2 flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <input
                      type="text"
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                      placeholder="Contoh: Tolong sediakan sedotan tambahan / tisu"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                )}
              </div>
            </section>

            {/* Section 2: "Promo buat pesananmu" */}
            <section className="bg-white">
              <button
                type="button"
                onClick={() => setIsPromoModalOpen(true)}
                className="w-full px-4 py-3.5 text-left hover:bg-slate-50/70 transition cursor-pointer space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-slate-900">
                    Promo buat pesananmu
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="w-6 h-6 rounded bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                    <TicketPercent className="w-3.5 h-3.5" />
                  </div>

                  {hasAppliedVoucher ? (
                    <>
                      <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[11px] font-semibold">
                        -Rp{discountAmount.toLocaleString('id-ID')}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[11px] font-medium">
                        Gratis Antar
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[11px] font-mono font-semibold">
                        {appliedCode}
                      </span>
                    </>
                  ) : eligibleVouchers.length > 0 ? (
                    <>
                      <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[11px] font-semibold">
                        Hemat s.d. Rp{eligibleVouchers[0].discount.toLocaleString('id-ID')}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[11px] font-medium">
                        Gratis Antar
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[11px] font-medium">
                        {eligibleVouchers.length} Voucher
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-slate-500">
                      Pilih voucher atau masukkan kode promo
                    </span>
                  )}
                </div>

                {appliedCode && promoResult && !promoResult.valid && (
                  <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                    {promoResult.message}
                  </p>
                )}
              </button>
            </section>

            {/* Section 3: Metode Pembayaran (List Vertikal + "Lihat semua") */}
            <section className="bg-white px-4 py-3.5 space-y-1">
              <div className="flex items-center justify-between pb-1">
                <h2 className="text-[13px] font-semibold text-slate-900">Metode pembayaran</h2>
                <button
                  type="button"
                  onClick={openPaymentDrawer}
                  className="text-xs font-semibold text-emerald-600 hover:underline cursor-pointer"
                >
                  Lihat semua
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {PAYMENT_OPTIONS.slice(0, 3).map((option) => {
                  const isSelected = selectedPaymentId === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setSelectedPaymentId(option.id)}
                      className="w-full py-2.5 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[10px] font-semibold shrink-0 ${option.badgeColor}`}
                        >
                          {option.badgeText}
                        </span>
                        <span className="text-[13px] font-normal text-slate-800 truncate">
                          {option.label}
                        </span>
                      </div>

                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition ${
                          isSelected
                            ? 'border-2 border-emerald-600'
                            : 'border border-slate-300'
                        }`}
                      >
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-emerald-600" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Section 4: Cek Ringkasan Transaksimu, Yuk */}
            <section className="bg-white px-4 py-3.5 space-y-2 text-xs">
              <h2 className="text-[13px] font-semibold text-slate-900 pb-0.5">
                Cek ringkasan transaksimu, yuk
              </h2>

              <div className="flex justify-between text-slate-600">
                <span>Total harga ({totalQty} menu)</span>
                <span className="text-slate-800">Rp{subtotal.toLocaleString('id-ID')}</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Biaya antar ke meja</span>
                <span className="text-slate-800">Rp0</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-rose-600 font-medium">
                  <span>Diskon voucher ({appliedCode})</span>
                  <span>-Rp{discountAmount.toLocaleString('id-ID')}</span>
                </div>
              )}

              {discountAmount > 0 && (
                <div className="pt-1.5 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-semibold text-rose-600">
                  <BadgePercent className="w-3.5 h-3.5 fill-rose-600 text-white shrink-0" />
                  <span>Hemat Rp{discountAmount.toLocaleString('id-ID')}</span>
                </div>
              )}
            </section>
          </form>
        )}
      </main>

      {/* Modal Full / Sheet "← Metode pembayaran" */}
      {isPaymentModalOpen && (
        <div
          onClick={() => setIsPaymentModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white h-[92dvh] sm:h-auto sm:max-h-[86dvh] rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header Modal: ← Metode pembayaran */}
            <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                aria-label="Tutup metode pembayaran"
                className="p-1 -ml-1 rounded-full hover:bg-slate-100 text-slate-800 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h2 className="text-sm font-semibold text-slate-900">Metode pembayaran</h2>
            </div>

            {/* Body Grup Pembayaran Accordion */}
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {/* Grup 1 */}
              <div className="px-4 py-3">
                <button
                  type="button"
                  onClick={() =>
                    setOpenGroups((prev) => ({ ...prev, instan: !prev.instan }))
                  }
                  className="w-full py-1.5 flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="text-[13px] font-semibold text-slate-900">
                    Pembayaran Instan & Dompet Digital
                  </span>
                  {openGroups.instan ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </button>

                {openGroups.instan && (
                  <div className="divide-y divide-slate-100 mt-1">
                    {PAYMENT_OPTIONS.filter((o) => o.group === 'instan').map((opt) => {
                      const isChecked = tempPaymentId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setTempPaymentId(opt.id)}
                          className="w-full py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                              {opt.id === 'qris-all' ? (
                                <QrCode className="w-4 h-4" />
                              ) : (
                                <Smartphone className="w-4 h-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[13px] font-normal text-slate-900">
                                {opt.label}
                              </p>
                              <p className="text-[11px] text-slate-400 truncate">{opt.sub}</p>
                            </div>
                          </div>

                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition ${
                              isChecked
                                ? 'border-2 border-emerald-600'
                                : 'border border-slate-300'
                            }`}
                          >
                            {isChecked && (
                              <span className="w-2 h-2 rounded-full bg-emerald-600" />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Grup 2 */}
              <div className="px-4 py-3">
                <button
                  type="button"
                  onClick={() =>
                    setOpenGroups((prev) => ({ ...prev, kasir: !prev.kasir }))
                  }
                  className="w-full py-1.5 flex items-center justify-between text-left cursor-pointer"
                >
                  <span className="text-[13px] font-semibold text-slate-900">
                    Bayar di Tempat (Kasir Kafe)
                  </span>
                  {openGroups.kasir ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </button>

                {openGroups.kasir && (
                  <div className="divide-y divide-slate-100 mt-1">
                    {PAYMENT_OPTIONS.filter((o) => o.group === 'kasir').map((opt) => {
                      const isChecked = tempPaymentId === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setTempPaymentId(opt.id)}
                          className="w-full py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                              {opt.id === 'kasir-tunai' ? (
                                <Banknote className="w-4 h-4" />
                              ) : (
                                <CreditCard className="w-4 h-4" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-[13px] font-normal text-slate-900">
                                {opt.label}
                              </p>
                              <p className="text-[11px] text-slate-400 truncate">{opt.sub}</p>
                            </div>
                          </div>

                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition ${
                              isChecked
                                ? 'border-2 border-emerald-600'
                                : 'border border-slate-300'
                            }`}
                          >
                            {isChecked && (
                              <span className="w-2 h-2 rounded-full bg-emerald-600" />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Bar Modal Metode Pembayaran: Total Bayar + Tombol "Pilih" */}
            <div className="px-4 py-3 border-t border-slate-200/80 bg-white flex items-center justify-between gap-3 shrink-0">
              <div>
                <p className="text-[11px] text-slate-500">Total Bayar</p>
                <p className="text-sm sm:text-base font-bold text-slate-900">
                  Rp{finalTotal.toLocaleString('id-ID')}
                </p>
              </div>
              <button
                type="button"
                onClick={confirmPaymentSelection}
                className="px-8 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition active:scale-95 cursor-pointer"
              >
                Pilih
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Sheet / Modal Pilihan Promo */}
      {isPromoModalOpen && (
        <div
          onClick={() => setIsPromoModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[88dvh] flex flex-col overflow-hidden"
          >
            {/* Header Modal: ✕ Promo */}
            <div className="px-4 pt-3.5 pb-2.5 flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsPromoModalOpen(false)}
                aria-label="Tutup promo"
                className="p-1 -ml-1 rounded-full hover:bg-slate-100 text-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              <h2 className="text-sm font-semibold text-slate-900">Promo</h2>
            </div>

            {/* Body Scrollable */}
            <div className="flex-1 overflow-y-auto px-4 pb-5 space-y-4">
              <div>
                {hasAppliedVoucher ? (
                  <p className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    Kamu dapat diskon{' '}
                    <span className="text-rose-600">
                      Rp{discountAmount.toLocaleString('id-ID')}
                    </span>{' '}
                    🎉
                  </p>
                ) : eligibleVouchers.length > 0 ? (
                  <p className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    Pilih promo hemat s.d.{' '}
                    <span className="text-rose-600">
                      Rp{eligibleVouchers[0].discount.toLocaleString('id-ID')}
                    </span>{' '}
                    🎉
                  </p>
                ) : (
                  <p className="text-sm font-semibold text-slate-900">
                    Masukkan kode promo kamu
                  </p>
                )}
              </div>

              {/* Input Kode Promo */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={voucherInput}
                      onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                      placeholder="Punya kode promo? Ketik di sini"
                      className="w-full pl-3 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-semibold uppercase tracking-wider text-slate-900 placeholder:font-sans placeholder:text-slate-400 placeholder:font-normal placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:border-emerald-600 focus:bg-white transition"
                    />
                    {voucherInput && (
                      <button
                        type="button"
                        onClick={handleClearVoucher}
                        aria-label="Hapus kode"
                        className="w-5 h-5 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-600 flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => applyCode(voucherInput)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition active:scale-95 shrink-0 cursor-pointer"
                  >
                    Pakai
                  </button>
                </div>

                {voucherNotice && !voucherNotice.valid && (
                  <div className="rounded-xl px-3 py-2 text-[11px] bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span>{voucherNotice.message}</span>
                  </div>
                )}
              </div>

              {/* Daftar Voucher Tersedia */}
              {eligibleVouchers.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-slate-900">
                    Diskon Rp
                    {(hasAppliedVoucher
                      ? discountAmount
                      : eligibleVouchers[0].discount
                    ).toLocaleString('id-ID')}
                  </h3>

                  <div className="space-y-2.5">
                    {eligibleVouchers.map(({ voucher: v, discount }, idx) => {
                      const isChecked = appliedCode === v.code && Boolean(promoResult?.valid);
                      const isBest = v.code === bestVoucherCode;
                      const cardTheme =
                        idx % 2 === 0
                          ? 'bg-rose-50/70 border-rose-200/80'
                          : 'bg-amber-50/70 border-amber-200/80';
                      const textTheme = idx % 2 === 0 ? 'text-rose-600' : 'text-amber-600';

                      return (
                        <div
                          key={v.code}
                          onClick={() => handleToggleVoucherCard(v.code)}
                          className={`relative rounded-xl border overflow-hidden cursor-pointer transition select-none ${cardTheme} ${
                            isChecked ? 'ring-1 ring-emerald-600' : ''
                          }`}
                        >
                          {isBest && (
                            <div className="absolute top-0 right-0 bg-rose-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-bl-lg inline-flex items-center gap-1">
                              <span>Paling hemat</span>
                              <ThumbsUp className="w-2.5 h-2.5 fill-white" />
                            </div>
                          )}

                          <div className="flex items-stretch">
                            <div className="w-26 sm:w-28 p-3 flex flex-col items-center justify-center text-center border-r border-dashed border-slate-300/90 shrink-0">
                              <span className={`text-[10px] font-semibold ${textTheme}`}>
                                Diskon
                              </span>
                              <span
                                className={`text-xl font-bold leading-tight ${textTheme}`}
                              >
                                {v.discountType === 'percent'
                                  ? `${v.discountValue}%`
                                  : `Rp${Math.round(v.discountValue / 1000)}rb`}
                              </span>
                              <span className="text-[10px] text-slate-500 mt-0.5">
                                Hemat Rp{discount.toLocaleString('id-ID')}
                              </span>
                            </div>

                            <div className="flex-1 p-3 pr-3.5 flex items-center justify-between gap-2 min-w-0">
                              <div className="min-w-0 space-y-0.5">
                                <p className="text-xs font-medium text-slate-900">
                                  {v.minOrder > 0
                                    ? `Min. belanja Rp${v.minOrder.toLocaleString('id-ID')}`
                                    : 'Tanpa min. belanja'}
                                </p>
                                <p className="text-[11px] font-mono font-medium text-emerald-700">
                                  Kode: {v.code}
                                </p>
                                {v.description && (
                                  <p className="text-[10px] text-slate-500 line-clamp-1">
                                    {v.description}
                                  </p>
                                )}
                              </div>

                              <div
                                className={`w-5 h-5 rounded flex items-center justify-center shrink-0 transition ${
                                  isChecked
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-white border border-slate-300'
                                }`}
                              >
                                {isChecked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Voucher Belum Bisa Dipakai */}
              {ineligibleVouchers.length > 0 && (
                <div className="space-y-2 pt-1">
                  <h3 className="text-xs font-semibold text-slate-900">
                    Belanja lagi untuk pakai vouchernya
                  </h3>

                  <div className="space-y-2">
                    {ineligibleVouchers.map(({ voucher: v, shortfall }) => (
                      <div
                        key={v.code}
                        className="rounded-xl border border-slate-200 bg-slate-50/90 opacity-80 flex items-stretch overflow-hidden"
                      >
                        <div className="w-26 sm:w-28 p-3 flex flex-col items-center justify-center text-center border-r border-dashed border-slate-300 shrink-0">
                          <span className="text-[10px] font-medium text-slate-500">Diskon</span>
                          <span className="text-lg font-bold text-slate-700 leading-tight">
                            {v.discountType === 'percent'
                              ? `${v.discountValue}%`
                              : `Rp${Math.round(v.discountValue / 1000)}rb`}
                          </span>
                        </div>

                        <div className="flex-1 p-3 flex items-center justify-between gap-2 min-w-0">
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-xs font-medium text-slate-800">
                              Min. belanja Rp{v.minOrder.toLocaleString('id-ID')}
                            </p>
                            <p className="text-[11px] font-mono text-slate-500">
                              Kode: {v.code}
                            </p>
                            <p className="text-[11px] text-rose-600">
                              Tambah Rp{shortfall.toLocaleString('id-ID')} lagi
                            </p>
                          </div>

                          <div className="w-5 h-5 rounded bg-slate-200 border border-slate-300 shrink-0" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Tombol "Balik" */}
            <div className="p-3.5 border-t border-slate-100 bg-white shrink-0">
              <button
                type="button"
                onClick={() => setIsPromoModalOpen(false)}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm transition active:scale-[0.99] cursor-pointer"
              >
                Balik
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Bar Tetap Persis Referensi (Total tagihan di atas + Tombol Hijau Penuh di Bawah) */}
      {cart.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200/80 px-4 pt-2.5 pb-3 z-40">
          <div className="max-w-lg mx-auto space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700">Total tagihan</span>
              <div className="flex items-baseline gap-1.5">
                {discountAmount > 0 && (
                  <span className="text-[11px] text-slate-400 line-through">
                    Rp{subtotal.toLocaleString('id-ID')}
                  </span>
                )}
                <span className="text-sm sm:text-base font-bold text-rose-600">
                  Rp{finalTotal.toLocaleString('id-ID')}
                </span>
              </div>
            </div>

            {canOrder ? (
              <button
                type="submit"
                form="checkout-form"
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex flex-col items-center justify-center active:scale-[0.99] transition cursor-pointer"
              >
                <span className="text-xs sm:text-sm font-semibold">Pesan sekarang</span>
                {hasAppliedVoucher && (
                  <span className="text-[10px] font-normal text-emerald-100">
                    Promo {appliedCode} aktif • Hemat Rp{discountAmount.toLocaleString('id-ID')}
                  </span>
                )}
              </button>
            ) : (
              <div className="w-full py-3 px-4 rounded-xl bg-slate-200 text-slate-600 font-semibold text-xs flex items-center justify-center gap-1.5">
                {isHolidayClosed ? (
                  <>
                    <CalendarOff className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>Kafe Sedang Libur</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span>Pemesanan Tutup</span>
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