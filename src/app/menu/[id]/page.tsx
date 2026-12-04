'use client';

import React, { useState, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCafe } from '@/context/CafeContext';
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
} from 'lucide-react';

const DRINK_ADDONS = [
  { name: 'Extra Espresso Shot', price: 6000 },
  { name: 'Ganti Oat Milk', price: 8000 },
  { name: 'Caramel Drizzle', price: 4000 },
];

const FOOD_ADDONS = [
  { name: 'Extra Keju Parmesan', price: 6000 },
  { name: 'Telur Mata Sapi / Onsen', price: 5000 },
  { name: 'Sambal Matah / Chili Oil', price: 3000 },
];

function MenuDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { menus, cart, orders, addToCart } = useCafe();

  const item = menus.find((m) => m.id === params.id);
  const isDrink = item?.category === 'Coffee' || item?.category === 'Non-Coffee';

  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState(isDrink ? 'Ice (Dingin)' : 'Tidak Pedas');
  const [sugarOrSize, setSugarOrSize] = useState(isDrink ? 'Normal Sugar' : 'Porsi Reguler');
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
          className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold"
        >
          Kembali ke Daftar Menu
        </button>
      </div>
    );
  }

  // Ambil daftar ulasan asli dari pesanan pelanggan yang memuat menu ini
  const menuReviews = orders.filter(
    (o) =>
      typeof o.rating === 'number' &&
      o.rating > 0 &&
      o.items.some((cartItem) => cartItem.menu.id === item.id)
  );

  const availableAddons = isDrink ? DRINK_ADDONS : FOOD_ADDONS;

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

  // 1. Masuk ke keranjang saja
  const handleAddToCartOnly = () => {
    addToCart({
      menu: item,
      qty,
      variant,
      sugarOrSize,
      addons: selectedAddons,
      addonPrice: addonTotal,
      notes: notes.trim(),
    });
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2500);
  };

  // 2. Pesan Langsung (masuk keranjang & langsung ke /cart)
  const handleOrderDirect = () => {
    addToCart({
      menu: item,
      qty,
      variant,
      sugarOrSize,
      addons: selectedAddons,
      addonPrice: addonTotal,
      notes: notes.trim(),
    });
    router.push('/cart');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 pb-32">
      {/* Top Navbar Halaman Detail + Ikon Keranjang ke /cart */}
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
              <p className="text-[11px] text-slate-400">Pilih varian & catatan</p>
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

      {/* Notifikasi Toast saat berhasil masuk keranjang */}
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
        {/* Card Gambar + Info Menu & Rating Real-Time */}
        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-2xs">
          <div className="h-56 sm:h-72 bg-slate-100">
            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
          </div>

          <div className="p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              {item.reviewsCount > 0 ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {item.rating.toFixed(1)} ({item.reviewsCount} ulasan)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                  <Star className="w-3.5 h-3.5 text-amber-400" />
                  Baru • Belum ada ulasan
                </span>
              )}

              <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 bg-sky-50 px-2.5 py-1 rounded-full">
                <Clock className="w-3.5 h-3.5" />
                Estimasi {item.prepTime}
              </span>
            </div>

            <div className="flex items-start justify-between gap-3 pt-1">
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

            {/* Ulasan Asli Pelanggan (Muncul otomatis jika menu sudah pernah di-rating) */}
            {menuReviews.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <MessageSquareQuote className="w-3.5 h-3.5 text-amber-500" />
                  Ulasan Pelanggan Terbaru ({menuReviews.length})
                </p>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {menuReviews.slice(0, 5).map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-extrabold text-slate-800">
                          {rev.customerName}{' '}
                          <span className="text-[10px] font-normal text-slate-400">
                            • Meja #{rev.tableNumber}
                          </span>
                        </p>
                        <p className="text-xs text-slate-600">
                          {rev.reviewComment || 'Sajian nikmat & pelayanan memuaskan!'}
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-0.5 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full shrink-0">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span className="text-[11px] font-extrabold text-amber-700">
                          {rev.rating}.0
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Card Kustomisasi Varian & Catatan */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-5 shadow-2xs">
          {/* Jumlah Porsi */}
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

          {/* Pilihan 1 */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              {isDrink ? 'Pilih Penyajian' : 'Tingkat Kepedasan'}
            </label>
            <div className="grid grid-cols-2 gap-2.5 mt-2">
              {(isDrink ? ['Ice (Dingin)', 'Hot (Panas)'] : ['Tidak Pedas', 'Pedas Sedang']).map(
                (opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setVariant(opt)}
                    className={`py-3 px-3 rounded-2xl text-xs sm:text-sm font-bold border transition cursor-pointer ${
                      variant === opt
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Pilihan 2 */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              {isDrink ? 'Takaran Gula' : 'Pilihan Porsi'}
            </label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {(isDrink
                ? ['Normal Sugar', 'Less Sugar', 'No Sugar']
                : ['Porsi Reguler', 'Upsize (+25%)', 'Sharing']
              ).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSugarOrSize(opt)}
                  className={`py-2.5 px-2 rounded-2xl text-xs font-bold border transition cursor-pointer ${
                    sugarOrSize === opt
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Extra Topping */}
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
                        : 'border-slate-200 text-slate-700'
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
                    <span className="text-slate-500">
                      +Rp {addon.price.toLocaleString('id-ID')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Catatan Khusus */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <MessageSquarePlus className="w-4 h-4 text-rose-500" /> Catatan untuk Barista / Dapur
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                isDrink
                  ? 'Contoh: Es batunya dipisah ya mas, jangan terlalu manis...'
                  : 'Contoh: Tanpa daun bawang, saus dipisah ya...'
              }
              className="w-full mt-2 p-3.5 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-500 bg-slate-50"
            />
          </div>
        </div>
      </main>

      {/* Bottom Bar ala Online Shop */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200/80 p-3.5 z-40">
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