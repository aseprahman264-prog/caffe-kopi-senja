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
  Sparkles,
  Check,
  ShoppingCart,
  Zap,
  Loader2,
  MessageSquareQuote,
  Award,
  Flame,
  Utensils,
  ChevronRight,
  ChevronLeft,
  Lock,
  CalendarOff,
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

function MenuDetailContent() {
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

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [qty, setQty] = useState(1);
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [addedToast, setAddedToast] = useState(false);

  const totalCartQty = cart.reduce((sum, c) => sum + c.qty, 0);

  if (!item) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4 text-center space-y-4">
        <p className="text-slate-600 font-bold">Menu tidak ditemukan.</p>
        <button
          onClick={() => router.push('/')}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold cursor-pointer"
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

  const menuReviews = orders.filter(
    (o) =>
      typeof o.rating === 'number' &&
      o.rating > 0 &&
      o.items.some((cartItem) => cartItem.menu.id === item.id)
  );

  const pairingMenus = menus
    .filter((m) => m.id !== item.id && m.available && m.category !== item.category)
    .slice(0, 2);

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

  const finalPrice = (item.price + addonTotal) * qty;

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
    <div className="min-h-screen bg-white text-slate-900 pb-32">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="w-10 h-10 rounded-2xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 active:scale-95 transition cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 line-clamp-1">
                Detail Menu
              </h1>
              <p className="text-[11px] text-slate-400">Sesuaikan varian & tambahan selera</p>
            </div>
          </div>

          <Link
            href="/cart"
            aria-label="Buka Keranjang"
            className="relative p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200/80 active:scale-95 transition"
          >
            <ShoppingCart className="w-5 h-5" />
            {totalCartQty > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[10px] font-extrabold min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
                {totalCartQty}
              </span>
            )}
          </Link>
        </div>
      </header>

      {/* Notifikasi Toast */}
      {addedToast && (
        <div className="fixed top-16 inset-x-4 max-w-sm mx-auto z-50 bg-emerald-600 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-lg flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Check className="w-4 h-4" /> Berhasil masuk ke keranjang!
          </span>
          <Link href="/cart" className="underline">
            Buka Keranjang
          </Link>
        </div>
      )}

      <main className="max-w-3xl mx-auto px-4 pt-4 sm:pt-6 space-y-5">
        {/* Banner Pemberitahuan Jika Toko Sedang Tutup atau Libur */}
        {!storeStatusInfo.isOpen && (
          <div
            className={`rounded-2xl border p-3.5 flex items-start gap-2.5 ${
              isHolidayClosed
                ? 'bg-amber-50 border-amber-200 text-amber-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            {isHolidayClosed ? (
              <CalendarOff className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <Lock className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div className="text-xs leading-relaxed">
              <p className="font-extrabold">
                {isHolidayClosed
                  ? storeStatusInfo.holidayReason
                  : 'Pemesanan Online Sedang Tutup'}
              </p>
              <p className="opacity-90 mt-0.5">{settings.closedMessage}</p>
            </div>
          </div>
        )}

        {/* 1. CARD GALERI FOTO + INFO UTAMA MENU */}
        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-2xs">
          <div className="relative h-60 sm:h-80 bg-slate-100">
            <img src={currentPhoto} alt={item.name} className="w-full h-full object-cover" />

            {item.badge && (
              <span className="absolute top-3.5 left-3.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500 text-white text-[11px] font-extrabold shadow-sm">
                <Award className="w-3.5 h-3.5" />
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
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-sm active:scale-95 transition cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((prev) =>
                      prev === galleryImages.length - 1 ? 0 : prev + 1
                    )
                  }
                  aria-label="Foto berikutnya"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-sm active:scale-95 transition cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                <span className="absolute bottom-3.5 left-3.5 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-[11px] font-extrabold">
                  {safePhotoIdx + 1} / {galleryImages.length}
                </span>
              </>
            )}

            <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 text-slate-800 text-[11px] font-extrabold shadow-xs">
              <Clock className="w-3.5 h-3.5 text-sky-600" />
              {item.prepTime}
            </span>
          </div>

          {/* Strip Thumbnail Galeri jika Admin Upload lebih dari 1 foto */}
          {galleryImages.length > 1 && (
            <div className="px-5 pt-3.5 flex items-center gap-2 overflow-x-auto">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhotoIndex(idx)}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 transition cursor-pointer ${
                    safePhotoIdx === idx
                      ? 'border-emerald-600 scale-105 shadow-2xs'
                      : 'border-slate-200 opacity-70 hover:opacity-100'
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

          <div className="p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200/70 px-2.5 py-0.5 rounded-full">
                {item.category}
              </span>

              {item.reviewsCount > 0 ? (
                <a
                  href="#ulasan-pelanggan"
                  className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-full hover:bg-amber-100 transition"
                >
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {item.rating.toFixed(1)} ({item.reviewsCount} ulasan)
                </a>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                  Menu Pilihan
                </span>
              )}
            </div>

            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                {item.name}
              </h2>
              <p className="text-lg sm:text-xl font-extrabold text-emerald-600 shrink-0">
                Rp {item.price.toLocaleString('id-ID')}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              {item.description}
            </p>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                <Flame className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-[11px] font-bold text-emerald-900">
                  Diracik Segar Saat Dipesan
                </span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-amber-50/60 border border-amber-100">
                <Utensils className="w-4 h-4 text-amber-600 shrink-0" />
                <span className="text-[11px] font-bold text-amber-900">
                  Bisa Custom Varian & Topping
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. CARD KUSTOMISASI DINAMIS & CATATAN */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-5 shadow-2xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              Jumlah Pesanan
            </span>
            <div className="flex items-center gap-3 bg-slate-100 px-3 py-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="w-7 h-7 rounded-xl bg-white shadow-2xs flex items-center justify-center text-slate-700 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-extrabold text-sm w-5 text-center text-slate-900">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(qty + 1)}
                className="w-7 h-7 rounded-xl bg-white shadow-2xs flex items-center justify-center text-slate-700 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {activeGroups.map((grp) => {
            const currentVal = selectedChoices[grp.id] || grp.choices[0] || '';
            const colsClass =
              grp.choices.length === 2
                ? 'grid-cols-2'
                : grp.choices.length >= 3
                ? 'grid-cols-2 sm:grid-cols-3'
                : 'grid-cols-1';

            return (
              <div key={grp.id}>
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                  {grp.title}
                </label>
                <div className={`grid ${colsClass} gap-2 mt-2`}>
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
                        className={`py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                          active
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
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
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" /> Tambahan / Extra Topping (Opsional)
              </label>
              <div className="space-y-2 mt-2.5">
                {availableAddons.map((addon) => {
                  const checked = selectedAddons.includes(addon.name);
                  return (
                    <button
                      key={addon.name}
                      type="button"
                      onClick={() => toggleAddon(addon.name)}
                      className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        checked
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                          : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center ${
                            checked ? 'bg-emerald-600 text-white' : 'border border-slate-300'
                          }`}
                        >
                          {checked && <Check className="w-3.5 h-3.5" />}
                        </span>
                        {addon.name}
                      </span>
                      <span className="text-slate-600 font-bold">
                        {addon.price > 0
                          ? `+Rp ${addon.price.toLocaleString('id-ID')}`
                          : 'Gratis'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <MessageSquarePlus className="w-4 h-4 text-rose-500" /> Catatan untuk Barista / Dapur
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
              className="w-full mt-2 p-3.5 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-500 bg-slate-50 focus:bg-white transition"
            />
          </div>
        </div>

        {/* 3. REKOMENDASI MENU PENDAMPING */}
        {pairingMenus.length > 0 && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-violet-600" />
                Cocok Dinikmati Bersama
              </p>
              <span className="text-[11px] font-semibold text-slate-400">Rekomendasi</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {pairingMenus.map((pair) => (
                <Link
                  key={pair.id}
                  href={`/menu/${pair.id}`}
                  className="p-2.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/60 border border-slate-200/80 hover:border-emerald-200 flex items-center justify-between gap-2.5 transition group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={pair.image}
                      alt={pair.name}
                      className="w-12 h-12 rounded-xl object-cover bg-white shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-900 truncate group-hover:text-emerald-700">
                        {pair.name}
                      </p>
                      <p className="text-[11px] font-bold text-emerald-600 mt-0.5">
                        Rp {pair.price.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 4. ULASAN PELANGGAN DI BAGIAN PALING BAWAH */}
        <div
          id="ulasan-pelanggan"
          className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3.5 shadow-2xs"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                <MessageSquareQuote className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-800">
                  Ulasan Pelanggan
                </h3>
                <p className="text-[11px] text-slate-400">
                  {menuReviews.length > 0
                    ? `${menuReviews.length} pelanggan memberikan penilaian`
                    : 'Jadilah yang pertama memberikan ulasan setelah memesan'}
                </p>
              </div>
            </div>

            {item.reviewsCount > 0 && (
              <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 px-3 py-1 rounded-2xl">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-extrabold text-amber-800">
                  {item.rating.toFixed(1)}
                </span>
                <span className="text-[11px] text-amber-600">/ 5.0</span>
              </div>
            )}
          </div>

          {menuReviews.length === 0 ? (
            <div className="py-6 text-center space-y-1 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-xs font-bold text-slate-600">Belum ada ulasan tertulis</p>
              <p className="text-[11px] text-slate-400">
                Pesan menu ini dan beri bintang setelah pesanan selesai disajikan!
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {menuReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-extrabold text-slate-900">
                        {rev.customerName}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-400">
                        • Meja #{rev.tableNumber} • {rev.createdAt}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {rev.reviewComment || 'Sajian nikmat & pelayanan memuaskan!'}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1 bg-white border border-amber-200 px-2.5 py-1 rounded-full shrink-0 shadow-2xs">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-extrabold text-amber-700">{rev.rating}.0</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Bottom Bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200/80 p-3.5 z-40">
        {canOrder ? (
          <div className="max-w-3xl mx-auto grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleAddToCartOnly}
              className="py-3.5 px-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>+ Keranjang</span>
            </button>

            <button
              type="button"
              onClick={handleOrderDirect}
              className="py-3.5 px-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>Pesan Langsung • Rp {finalPrice.toLocaleString('id-ID')}</span>
            </button>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto">
            <div className="w-full py-3.5 px-4 rounded-2xl bg-slate-200 text-slate-600 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2">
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