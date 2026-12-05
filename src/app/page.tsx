'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useCafe } from '@/context/CafeContext';
import { Category } from '@/types/cafe';
import WelcomeForm from '@/components/customer/WelcomeForm';
import Navbar from '@/components/customer/Navbar';
import HeroBanner from '@/components/customer/HeroBanner';
import OrderTracker from '@/components/customer/OrderTracker';
import VoucherPromoStrip from '@/components/customer/VoucherPromoStrip';
import CategoryTabs from '@/components/customer/CategoryTabs';
import MenuCard from '@/components/customer/MenuCard';
import Footer from '@/components/customer/Footer';
import {
  ShoppingCart,
  Search,
  X,
  Lock,
  CalendarOff,
} from 'lucide-react';

export default function CustomerPage() {
  const {
    menus,
    cart,
    orders,
    customer,
    settings,
    storeStatusInfo,
    saveCustomerSession,
    isHydrated,
  } = useCafe();

  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [scannedTable, setScannedTable] = useState<string>('');

  useEffect(() => {
    if (!isHydrated) return;

    const handleUrlParams = async () => {
      await Promise.resolve();
      const params = new URLSearchParams(window.location.search);

      // 1. Mode Preview Admin (/?preview=admin)
      if (params.get('preview') === 'admin' && !customer) {
        saveCustomerSession({
          name: 'Mode Preview Admin',
          tableNumber: '00',
        });
        return;
      }

      // 2. Scan QR Code Meja (/?table=05)
      const tableParam = params.get('table');
      if (tableParam) {
        const formatted = tableParam.trim().padStart(2, '0');
        setScannedTable(formatted);

        if (customer && customer.tableNumber !== formatted) {
          saveCustomerSession({
            name: customer.name,
            tableNumber: formatted,
          });
        }
      }
    };

    handleUrlParams();
  }, [isHydrated, customer, saveCustomerSession]);

  // Menu unggulan untuk strip "Menu pilihan buatmu" (4 kolom tanpa scroll samping)
  const featuredMenus = useMemo(() => {
    const available = menus.filter((m) => m.available);
    const highlighted = available.filter((m) => m.badge || m.reviewsCount > 0);
    return (highlighted.length >= 4 ? highlighted : available).slice(0, 4);
  }, [menus]);

  // Pesanan milik sesi pelanggan saat ini saja (tidak bocor ke tamu baru di meja yang sama)
  const latestActiveOrder = useMemo(() => {
    if (!customer || isHydrated === false) return undefined;
    return orders.find(
      (o) =>
        o.tableNumber === customer.tableNumber &&
        o.customerName.trim().toLowerCase() === customer.name.trim().toLowerCase() &&
        !o.id.startsWith('POS-')
    );
  }, [orders, customer, isHydrated]);

  if (!isHydrated) {
    return <div className="min-h-screen bg-white" />;
  }

  if (!customer) {
    return <WelcomeForm initialTable={scannedTable} />;
  }

  const isAdminPreview =
    customer.tableNumber === '00' && customer.name === 'Mode Preview Admin';
  const canOrder = storeStatusInfo.isOpen || isAdminPreview;
  const isHolidayClosed = !storeStatusInfo.isOpen && Boolean(storeStatusInfo.holidayReason);

  const filteredMenus = menus.filter((m) => {
    const matchCategory = selectedCategory === 'All' || m.category === selectedCategory;
    const matchSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalCartPrice = cart.reduce(
    (sum, item) => sum + (item.menu.price + item.addonPrice) * item.qty,
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/75 text-slate-900">
      <Navbar />

      {/* AREA ATAS GRADASI HIJAU PASTEL ALA MARKETPLACE */}
      <div className="bg-gradient-to-b from-emerald-100/80 via-emerald-50/70 to-white border-b border-slate-100">
        {/* Search Bar Bulat Full Width dengan Tombol "Cari" Hijau */}
        <div className="sticky top-0 z-30 bg-emerald-50/95 backdrop-blur-xs px-3.5 py-2.5 border-b border-emerald-100/70">
          <div className="max-w-lg mx-auto">
            <div className="w-full flex items-center bg-white rounded-full border border-emerald-500/75 pl-3.5 pr-1 py-1 shadow-2xs">
              <Search className="w-4 h-4 text-slate-400 shrink-0 mr-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari kopi, matcha, croissant, atau makanan..."
                className="w-full text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Hapus pencarian"
                  className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {}}
                className="px-3.5 py-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition shrink-0 cursor-pointer"
              >
                Cari
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-lg mx-auto px-3.5 pt-2.5 pb-3.5 space-y-2.5">
          {/* Banner Pemberitahuan Jika Toko Tutup atau Libur Mendadak */}
          {!storeStatusInfo.isOpen && (
            <div
              className={`rounded-xl border p-3 flex items-start gap-2.5 ${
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
                <p className="font-semibold">
                  {isHolidayClosed
                    ? storeStatusInfo.holidayReason
                    : 'Pemesanan Online Sedang Tutup'}
                </p>
                <p className="opacity-90 mt-0.5">{settings.closedMessage}</p>
                <p className="text-[11px] font-medium opacity-80 mt-0.5">
                  Jam Operasional Normal: {storeStatusInfo.scheduleLabel}
                </p>
              </div>
            </div>
          )}

          {/* Hero Banner Asli */}
          <HeroBanner />

          {/* 3 Pill Info Singkat dengan Custom SVG Berwarna-warni & Teks Utuh Tanpa Kepotong */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            {/* Pill 1: Nomor Meja (Ikon Pin Merah-Emas) */}
            <div className="flex-1 min-w-fit bg-white rounded-xl border border-slate-200/80 px-2.5 py-1.5 flex items-center justify-center gap-1.5 shadow-2xs">
              <span className="w-5 h-5 rounded-md bg-rose-50 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none">
                  <path
                    d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
                    fill="#F43F5E"
                  />
                  <circle cx="12" cy="9" r="2.6" fill="#FDE047" />
                </svg>
              </span>
              <span className="text-[11px] font-medium text-slate-800 whitespace-nowrap">
                Meja #{customer.tableNumber}
              </span>
            </div>

            {/* Pill 2: Fresh Brew / Racikan Segar (Ikon Kopi Hangat Cokelat-Oranye) */}
            <div className="flex-1 min-w-fit bg-white rounded-xl border border-slate-200/80 px-2.5 py-1.5 flex items-center justify-center gap-1.5 shadow-2xs">
              <span className="w-5 h-5 rounded-md bg-amber-50 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none">
                  <path
                    d="M4 9h12v5a5 5 0 01-5 5H9a5 5 0 01-5-5V9z"
                    fill="#D97706"
                  />
                  <path
                    d="M16 10h2a2.5 2.5 0 010 5h-2"
                    stroke="#F59E0B"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M7.5 4.5c0 1 .8 1.5.8 2.5M11.5 4c0 1 .8 1.5.8 2.5"
                    stroke="#FB923C"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="text-[11px] font-medium text-slate-800 whitespace-nowrap">
                Fresh Brew
              </span>
            </div>

            {/* Pill 3: Gratis Antar ke Meja (Ikon Perisai Hijau-Toska) */}
            <div className="flex-1 min-w-fit bg-white rounded-xl border border-slate-200/80 px-2.5 py-1.5 flex items-center justify-center gap-1.5 shadow-2xs">
              <span className="w-5 h-5 rounded-md bg-emerald-50 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none">
                  <path
                    d="M12 2L4 5.5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5.5L12 2z"
                    fill="#10B981"
                  />
                  <path
                    d="M9 12.2l2 2 4-4.2"
                    stroke="#FEF08A"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-[11px] font-medium text-slate-800 whitespace-nowrap">
                Gratis Antar
              </span>
            </div>
          </div>

          {/* Strip Promo Voucher Asli */}
          <VoucherPromoStrip />

          {/* Strip "Menu pilihan buatmu" (Grid 4 Kolom Tanpa Scroll Samping) */}
          {featuredMenus.length > 0 && !searchQuery && (
            <div className="bg-white rounded-2xl border border-slate-200/70 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-900">
                    Menu pilihan buatmu
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 text-[10px] font-medium">
                    Favorit Kafe
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">Hi, {customer.name}</span>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {featuredMenus.map((m) => (
                  <Link
                    key={m.id}
                    href={`/menu/${m.id}`}
                    className="group space-y-1 text-left"
                  >
                    <div className="aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-100">
                      <img
                        src={m.image}
                        alt={m.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                    </div>
                    <p className="text-[11px] font-semibold text-slate-900 truncate">
                      Rp{Math.round(m.price / 1000)}rb
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">{m.name}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MAIN CONTENT: ORDER TRACKER + CATEGORY TABS + GRID MENU 2 KOLOM */}
      <main className="flex-1 max-w-lg w-full mx-auto px-3.5 pt-3 pb-24 space-y-3">
        <OrderTracker order={latestActiveOrder} />

        {/* Filter Kategori */}
        <div className="bg-white rounded-2xl border border-slate-200/70 px-3 py-2">
          <CategoryTabs selected={selectedCategory} onSelect={setSelectedCategory} />
        </div>

        {/* Grid Daftar Menu 2 Kolom */}
        {filteredMenus.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/70 p-8 text-center space-y-1.5">
            <p className="text-xs font-semibold text-slate-800">Menu tidak ditemukan</p>
            <p className="text-[11px] text-slate-400">
              Coba kata kunci lain atau pilih kategori lainnya
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {filteredMenus.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>

      <Footer />

      {/* Floating Cart Bar menuju halaman /cart */}
      {cart.length > 0 && (
        <div className="fixed bottom-4 inset-x-3.5 max-w-lg mx-auto z-40">
          {canOrder ? (
            <Link
              href="/cart"
              className="w-full bg-white text-slate-900 p-3 rounded-2xl shadow-lg border border-slate-200 flex items-center justify-between hover:bg-slate-50 active:scale-95 transition"
            >
              <div className="flex items-center gap-2.5">
                <div className="relative bg-emerald-50 p-2 rounded-xl border border-emerald-200/70">
                  <ShoppingCart className="w-4 h-4 text-emerald-600" />
                  <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white text-[10px] font-semibold min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                    {totalQty}
                  </span>
                </div>
                <div className="text-left">
                  <p className="text-[11px] text-slate-400">Total Sementara</p>
                  <p className="font-bold text-xs sm:text-sm text-slate-900">
                    Rp {totalCartPrice.toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
              <span className="font-semibold text-xs bg-emerald-600 text-white px-3.5 py-2 rounded-xl">
                Lihat Keranjang &rarr;
              </span>
            </Link>
          ) : (
            <div className="w-full bg-slate-100 text-slate-600 p-3 rounded-2xl shadow-md border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-rose-500 shrink-0" />
                <span className="text-xs font-semibold">
                  {isHolidayClosed ? 'Kafe Sedang Libur' : 'Pemesanan Online Tutup'}
                </span>
              </div>
              <span className="text-[11px] font-medium text-slate-500">
                Buka {storeStatusInfo.scheduleLabel}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}