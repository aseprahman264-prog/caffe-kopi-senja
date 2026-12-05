'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCafe } from '@/context/CafeContext';
import { MenuOptionGroup, MenuAddonOption } from '@/types/cafe';
import {
  ArrowLeft,
  Star,
  Clock,
  Minus,
  Plus,
  MessageSquarePlus,
  Check,
  ShoppingCart,
  Loader2,
  Award,
  ChevronRight,
  ChevronLeft,
  Lock,
  CalendarOff,
  ShieldCheck,
  Store,
  TicketPercent,
  Utensils,
} from 'lucide-react';

const DEFAULT_DRINK_GROUPS: MenuOptionGroup[] = [
  { id: 'default-1', title: 'Pilih Penyajian', choices: ['Ice (Dingin)', 'Hot (Panas)'] },
  { id: 'default-2', title: 'Takaran Gula', choices: ['Normal Sugar', 'Less Sugar', 'No Sugar'] },
];

const DEFAULT_FOOD_GROUPS: MenuOptionGroup[] = [
  { id: 'default-1', title: 'Tingkat Kepedasan', choices: ['Tidak Pedas', 'Pedas Sedang'] },
  { id: 'default-2', title: 'Pilihan Porsi', choices: ['Porsi Reguler', 'Upsize (+25%)', 'Sharing'] },
];

const DRINK_ADDONS: MenuAddonOption[] = [
  { name: 'Extra Espresso Shot', price: 6000 },
  { name: 'Ganti Oat Milk', price: 8000 },
  { name: 'Caramel Drizzle', price: 4000 },
];

const FOOD_ADDONS: MenuAddonOption[] = [
  { name: 'Extra Keju Parmesan', price: 6000 },
  { name: 'Telur Mata Sapi / Onsen', price: 5000 },
  { name: 'Sambal Matah / Chili Oil', price: 3000 },
];

export function MenuDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { menus, cart, orders, customer, settings, storeStatusInfo, addToCart } = useCafe();

  const item = menus.find((m) => m.id === params.id);
  const isDrink = item?.category === 'Coffee' || item?.category === 'Non-Coffee';

  const galleryImages = useMemo<string[]>(() => {
    if (!item) return [];
    if (item.images && item.images.length > 0) return item.images;
    return item.image ? [item.image] : [];
  }, [item]);

  const activeGroups = useMemo<MenuOptionGroup[]>(() => {
    if (!item) return [];
    if (item.optionGroups && item.optionGroups.length > 0) {
      return item.optionGroups;
    }
    return isDrink ? DEFAULT_DRINK_GROUPS : DEFAULT_FOOD_GROUPS;
  }, [item, isDrink]);

  const availableAddons = useMemo<MenuAddonOption[]>(() => {
    if (!item) return [];
    if (item.customAddons && item.customAddons.length > 0) {
      return item.customAddons;
    }
    return isDrink ? DRINK_ADDONS : FOOD_ADDONS;
  }, [item, isDrink]);

  const activeVouchers = useMemo(
    () => (settings.vouchers || []).filter((v) => v.active),
    [settings.vouchers]
  );

  // Hitung total terjual/dipesan per menu dari data orders
  const soldCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    orders.forEach((order) => {
      order.items.forEach((ci) => {
        map[ci.menu.id] = (map[ci.menu.id] || 0) + ci.qty;
      });
    });
    return map;
  }, [orders]);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [addedToast, setAddedToast] = useState(false);

  const totalCartQty = cart.reduce((sum, c) => sum + c.qty, 0);

  if (!item) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 text-center space-y-3">
        <p className="text-sm font-medium text-slate-600">Menu tidak ditemukan.</p>
        <button
          onClick={() => router.push('/')}
          className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
        >
          Kembali ke Daftar Menu
        </button>
      </div>
    );
  }

  const isAdminPreview =
    customer?.tableNumber === '00' && customer?.name === 'Mode Preview Admin';
  const canOrder = (storeStatusInfo.isOpen || isAdminPreview) && item.available;
  const isHolidayClosed = !storeStatusInfo.isOpen && Boolean(storeStatusInfo.holidayReason);

  const safePhotoIdx =
    activePhotoIndex >= 0 && activePhotoIndex < galleryImages.length ? activePhotoIndex : 0;
  const currentPhoto = galleryImages[safePhotoIdx] || item.image;

  const itemSoldCount = Math.max(soldCountMap[item.id] || 0, item.reviewsCount);

  const menuReviews = orders.filter(
    (o) =>
      typeof o.rating === 'number' &&
      o.rating > 0 &&
      o.items.some((cartItem) => cartItem.menu.id === item.id)
  );

  const pairingMenus = menus
    .filter((m) => m.id !== item.id && m.available)
    .slice(0, 6);

  const resolvedChoices = activeGroups.map((grp) => ({
    title: grp.title,
    value: selectedChoices[grp.id] || grp.choices[0] || '',
  }));

  const primaryVariant = resolvedChoices[0]?.value || '';
  const secondaryVariant =
    resolvedChoices.length > 1
      ? resolvedChoices
          .slice(1)
          .map((r) => r.value)
          .join(' • ')
      : '';

  const toggleAddon = (name: string) => {
    setSelectedAddons((prev) =>
      prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]
    );
  };

  const addonTotal = selectedAddons.reduce((sum, name) => {
    const found = availableAddons.find((a) => a.name === name);
    return sum + (found ? found.price : 0);
  }, 0);

  const unitFinalPrice = item.price + addonTotal;
  const finalPrice = unitFinalPrice * qty;

  const handleAddToCartOnly = () => {
    if (!canOrder) return;
    addToCart({
      menu: item,
      qty,
      variant: primaryVariant,
      sugarOrSize: secondaryVariant,
      addons: selectedAddons,
      addonPrice: addonTotal,
      notes: notes.trim(),
    });
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  const handleOrderDirect = () => {
    if (!canOrder) return;
    addToCart({
      menu: item,
      qty,
      variant: primaryVariant,
      sugarOrSize: secondaryVariant,
      addons: selectedAddons,
      addonPrice: addonTotal,
      notes: notes.trim(),
    });
    router.push('/cart');
  };

  return (
    <div className="min-h-screen bg-slate-100/80 text-slate-900 pb-28">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-100">
        <div className="max-w-lg mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => router.back()}
              aria-label="Kembali"
              className="p-1.5 -ml-1.5 rounded-full hover:bg-slate-100 text-slate-800 active:scale-95 transition cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <p className="text-[13px] font-medium text-slate-800 truncate">{item.name}</p>
          </div>

          <Link
            href="/cart"
            aria-label="Buka Keranjang"
            className="relative p-1.5 rounded-full hover:bg-slate-100 text-slate-800 active:scale-95 transition shrink-0"
          >
            <ShoppingCart className="w-5 h-5" />
            {totalCartQty > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-rose-600 text-white text-[10px] font-semibold min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                {totalCartQty}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* Notifikasi Toast */}
      {addedToast && (
        <div className="fixed top-14 inset-x-4 max-w-sm mx-auto z-50 bg-slate-900/95 text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" /> Berhasil masuk ke keranjang
          </span>
          <Link href="/cart" className="text-emerald-400 font-semibold hover:underline">
            Lihat
          </Link>
        </div>
      )}

      <main className="max-w-lg mx-auto space-y-2">
        {/* Banner Pemberitahuan Jika Toko Sedang Tutup atau Libur */}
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

        {/* 1. GALERI FOTO + HARGA + INFO MENU */}
        <section className="bg-white">
          <div className="relative aspect-square max-h-96 w-full bg-slate-100 overflow-hidden">
            <img src={currentPhoto} alt={item.name} className="w-full h-full object-cover" />

            {item.badge && (
              <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-500 text-white text-[11px] font-semibold shadow-xs">
                <Award className="w-3 h-3" />
                {item.badge}
              </span>
            )}

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((prev) =>
                      prev === 0 ? galleryImages.length - 1 : prev - 1
                    )
                  }
                  aria-label="Foto sebelumnya"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-slate-800 flex items-center justify-center shadow-xs active:scale-95 transition cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((prev) =>
                      prev === galleryImages.length - 1 ? 0 : prev + 1
                    )
                  }
                  aria-label="Foto berikutnya"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-slate-800 flex items-center justify-center shadow-xs active:scale-95 transition cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded-md bg-white/90 text-slate-700 text-[11px] font-medium border border-slate-200/70">
              {safePhotoIdx + 1}/{Math.max(1, galleryImages.length)}
            </span>
          </div>

          {/* Thumbnail Galeri Tanpa Scroll Samping (Wrap Grid) */}
          {galleryImages.length > 1 && (
            <div className="px-4 pt-3 flex flex-wrap items-center gap-2">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`w-12 h-12 rounded-lg overflow-hidden border shrink-0 transition cursor-pointer ${
                    safePhotoIdx === idx
                      ? 'border-emerald-600 ring-1 ring-emerald-600'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${item.name} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Blok Harga, Pill Promo, Judul, Rating & Info Layanan */}
          <div className="px-4 pt-3.5 pb-4 space-y-2.5">
            <div className="flex items-baseline gap-2 flex-wrap">
              <p className="text-xl font-bold text-slate-900">
                Rp{unitFinalPrice.toLocaleString('id-ID')}
              </p>
              {addonTotal > 0 && (
                <span className="text-[11px] text-slate-400">
                  (Dasar Rp{item.price.toLocaleString('id-ID')} + Topping Rp
                  {addonTotal.toLocaleString('id-ID')})
                </span>
              )}
            </div>

            {/* Deretan Pill Promo Voucher Wrap (Tanpa Scroll Samping) */}
            {activeVouchers.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {activeVouchers.slice(0, 3).map((v) => (
                  <span
                    key={v.code}
                    className="px-2 py-0.5 rounded bg-rose-50 text-rose-600 text-[11px] font-medium"
                  >
                    {v.discountType === 'percent'
                      ? `Diskon ${v.discountValue}% (${v.code})`
                      : `Diskon Rp${Math.round(v.discountValue / 1000)}rb (${v.code})`}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <TicketPercent className="w-3.5 h-3.5 text-rose-600 shrink-0" />
              <span>
                Bisa pakai kode promo di halaman keranjang •{' '}
                <strong className="font-medium text-slate-800">{item.category}</strong>
              </span>
            </div>

            <div className="pt-0.5">
              <p className="text-[13px] sm:text-sm font-normal text-slate-900 leading-snug">
                <span className="inline-flex items-center px-1.5 py-0.5 mr-1.5 rounded bg-emerald-600 text-white text-[10px] font-semibold align-middle">
                  Official Cafe
                </span>
                {item.name}
              </p>
            </div>

            {/* Rating, Ulasan & Jumlah Dibeli */}
            <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
              <a
                href="#ulasan-pelanggan"
                className="inline-flex items-center gap-1 text-slate-800 hover:underline"
              >
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="font-medium">
                  {item.reviewsCount > 0 ? item.rating.toFixed(1) : '5.0'}
                </span>
                <span className="text-slate-400">({item.reviewsCount} ulasan)</span>
              </a>
              <span className="text-slate-300">•</span>
              <span>{itemSoldCount} terjual</span>
              <span className="text-slate-300">•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Saji {item.prepTime}</span>
              </span>
            </div>

            {/* Info Gratis Antar & Jaminan Higienis */}
            <div className="pt-2.5 border-t border-slate-100 space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <Utensils className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-slate-800">
                    <span className="font-bold italic text-emerald-700 mr-1">
                      GRATIS ANTAR
                    </span>
                    <span className="font-semibold">Rp0</span>{' '}
                    <span className="text-slate-400 line-through text-[11px]">Rp5.000</span>{' '}
                    <span>Saji ke meja</span>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Estimasi tiba di meja dalam {item.prepTime}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-slate-600 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Diracik segar saat dipesan • Bisa custom varian & topping</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. PILIH VARIAN, TOPPING, JUMLAH & CATATAN */}
        <section className="bg-white px-4 py-3.5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              Pilih varian & tambahan
            </span>
            <span className="text-[11px] text-slate-400">
              {activeGroups.length} opsi tersedia
            </span>
          </div>

          {activeGroups.map((grp) => {
            const currentVal = selectedChoices[grp.id] || grp.choices[0] || '';
            return (
              <div key={grp.id} className="space-y-2">
                <p className="text-xs text-slate-500">{grp.title}</p>
                <div className="flex flex-wrap gap-2">
                  {grp.choices.map((opt) => {
                    const active = currentVal === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() =>
                          setSelectedChoices((prev) => ({
                            ...prev,
                            [grp.id]: opt,
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs border transition cursor-pointer ${
                          active
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-700 font-medium'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {availableAddons.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <p className="text-xs text-slate-500">Tambahan / Extra Topping (Opsional)</p>
              <div className="space-y-1.5">
                {availableAddons.map((addon) => {
                  const checked = selectedAddons.includes(addon.name);
                  return (
                    <button
                      key={addon.name}
                      type="button"
                      onClick={() => toggleAddon(addon.name)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-xs transition cursor-pointer ${
                        checked
                          ? 'border-emerald-600 bg-emerald-50/70 text-emerald-900'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center ${
                            checked
                              ? 'bg-emerald-600 text-white'
                              : 'border border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                        </span>
                        <span>{addon.name}</span>
                      </span>
                      <span className="text-slate-600 font-medium">
                        {addon.price > 0
                          ? `+Rp${addon.price.toLocaleString('id-ID')}`
                          : 'Gratis'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Jumlah Pesanan */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-600">Jumlah pesanan</span>
            <div className="inline-flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                aria-label="Kurangi jumlah"
                className="w-7 h-7 flex items-center justify-center text-slate-500 hover:bg-slate-50 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-xs font-medium text-slate-900">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(qty + 1)}
                aria-label="Tambah jumlah"
                className="w-7 h-7 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Catatan untuk Barista / Dapur */}
          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <label className="text-xs text-slate-500 flex items-center gap-1.5">
              <MessageSquarePlus className="w-3.5 h-3.5 text-slate-400" />
              <span>Catatan untuk Barista / Dapur</span>
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                isDrink
                  ? 'Contoh: Es batunya dipisah ya mas, jangan terlalu manis...'
                  : 'Contoh: Tanpa daun bawang, saus dipisah ya...'
              }
              className="w-full p-2.5 rounded-lg border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 bg-slate-50/70 focus:bg-white transition"
            />
          </div>
        </section>

        {/* 3. DESKRIPSI & SPESIFIKASI MENU */}
        <section className="bg-white px-4 py-3.5 space-y-2.5">
          <h3 className="text-[13px] font-semibold text-slate-900">Deskripsi menu</h3>
          <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>

          <div className="pt-2 border-t border-slate-100 divide-y divide-slate-100 text-xs">
            <div className="py-2 flex justify-between">
              <span className="text-slate-400">Kategori</span>
              <span className="text-slate-800">{item.category}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-400">Estimasi penyajian</span>
              <span className="text-slate-800">{item.prepTime}</span>
            </div>
            <div className="py-2 flex justify-between">
              <span className="text-slate-400">Status stok</span>
              <span className="text-emerald-600 font-medium">
                {item.available ? 'Tersedia' : 'Habis'}
              </span>
            </div>
          </div>
        </section>

        {/* 4. ULASAN PEMBELI */}
        <section id="ulasan-pelanggan" className="bg-white px-4 py-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[13px] font-semibold text-slate-900">Ulasan pembeli</h3>
              <div className="flex items-center gap-1.5 mt-0.5 text-xs">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-slate-900">
                  {item.reviewsCount > 0 ? item.rating.toFixed(1) : '5.0'}
                </span>
                <span className="text-slate-400">
                  Dari {item.reviewsCount} rating • {menuReviews.length} ulasan
                </span>
              </div>
            </div>

            {menuReviews.length > 0 && (
              <span className="text-xs font-semibold text-emerald-600">Lihat semua</span>
            )}
          </div>

          {menuReviews.length === 0 ? (
            <div className="py-5 text-center space-y-1 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-xs font-medium text-slate-600">Belum ada ulasan tertulis</p>
              <p className="text-[11px] text-slate-400">
                Pesan menu ini dan beri bintang setelah pesanan selesai disajikan!
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {menuReviews.map((rev) => (
                <div key={rev.id} className="py-3 first:pt-1 last:pb-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-900">
                      {rev.customerName}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Meja #{rev.tableNumber} • {rev.createdAt}
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i < (rev.rating || 5)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {rev.reviewComment || 'Sajian nikmat & pelayanan memuaskan!'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 5. PROFIL KAFE & MENU REKOMENDASI GRID 2 KOLOM (TANPA SCROLL SAMPING) */}
        <section className="bg-white px-4 py-3.5 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[9px] font-semibold">
                    Official
                  </span>
                  <p className="text-xs sm:text-[13px] font-semibold text-slate-900 truncate">
                    {settings.cafeName}
                  </p>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {storeStatusInfo.isOpen ? 'Buka • Siap melayani pesanan' : 'Sedang tutup'}
                </p>
              </div>
            </div>

            <Link
              href="/"
              className="px-3 py-1.5 rounded-lg border border-emerald-600 text-emerald-600 text-xs font-semibold hover:bg-emerald-50 transition shrink-0"
            >
              Semua Menu
            </Link>
          </div>

          {pairingMenus.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-900">Cocok dinikmati bersama</p>

              {/* Grid 2 Kolom Rapi Tanpa Scroll ke Samping */}
              <div className="grid grid-cols-2 gap-2.5">
                {pairingMenus.map((pair) => {
                  const pairSoldCount = Math.max(
                    soldCountMap[pair.id] || 0,
                    pair.reviewsCount
                  );

                  return (
                    <Link
                      key={pair.id}
                      href={`/menu/${pair.id}`}
                      className="rounded-xl border border-slate-200/80 bg-white overflow-hidden hover:border-emerald-300 transition flex flex-col"
                    >
                      <div className="relative aspect-square bg-slate-100 overflow-hidden">
                        <img
                          src={pair.image}
                          alt={pair.name}
                          className="w-full h-full object-cover"
                        />
                        {pair.badge && (
                          <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-amber-500 text-white text-[9px] font-semibold">
                            {pair.badge}
                          </span>
                        )}
                      </div>

                      <div className="p-2.5 flex-1 flex flex-col justify-between space-y-1.5">
                        <div className="space-y-1">
                          <p className="text-xs text-slate-800 line-clamp-2 leading-snug">
                            <span className="inline-block px-1 py-0.2 mr-1 rounded bg-emerald-600 text-white text-[8px] font-semibold align-middle">
                              Cafe
                            </span>
                            {pair.name}
                          </p>

                          <p className="text-[13px] font-bold text-slate-900">
                            Rp{pair.price.toLocaleString('id-ID')}
                          </p>

                          <div className="flex items-center gap-1 flex-wrap">
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[9px] font-medium">
                              Gratis Antar
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 text-[9px] font-medium">
                              {pair.category}
                            </span>
                          </div>
                        </div>

                        {/* Rating, Jumlah Ulasan & Jumlah Dibeli */}
                        <div className="pt-1 flex items-center gap-1 text-[10px] text-slate-500 flex-wrap">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400 shrink-0" />
                          <span className="font-medium text-slate-700">
                            {pair.reviewsCount > 0 ? pair.rating.toFixed(1) : '5.0'}
                          </span>
                          <span>({pair.reviewsCount})</span>
                          <span>•</span>
                          <span>{pairSoldCount} terjual</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Bottom Bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200/80 px-4 py-2.5 z-40">
        {canOrder ? (
          <div className="max-w-lg mx-auto grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleOrderDirect}
              className="py-2 px-3 rounded-xl bg-white hover:bg-emerald-50 text-emerald-600 border border-emerald-600 flex flex-col items-center justify-center active:scale-95 transition cursor-pointer"
            >
              <span className="text-xs font-semibold">Beli langsung</span>
              <span className="text-[10px] text-emerald-600/90">
                Rp{finalPrice.toLocaleString('id-ID')}
              </span>
            </button>

            <button
              type="button"
              onClick={handleAddToCartOnly}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-[13px] flex items-center justify-center gap-1 active:scale-95 transition cursor-pointer"
            >
              <span>+ Keranjang</span>
            </button>
          </div>
        ) : (
          <div className="max-w-lg mx-auto">
            <div className="w-full py-2.5 px-4 rounded-xl bg-slate-200 text-slate-600 font-semibold text-xs flex items-center justify-center gap-2">
              {!item.available ? (
                <span>Stok Menu Habis</span>
              ) : isHolidayClosed ? (
                <>
                  <CalendarOff className="w-4 h-4 text-amber-600" />
                  <span>Kafe Sedang Libur</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-rose-600" />
                  <span>Pemesanan Online Sedang Tutup</span>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MenuDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
        </div>
      }
    >
      <MenuDetailContent />
    </Suspense>
  );
}