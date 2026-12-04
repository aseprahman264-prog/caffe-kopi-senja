'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCafe } from '@/context/CafeContext';
import { Category } from '@/types/cafe';
import WelcomeForm from '@/components/customer/WelcomeForm';
import Navbar from '@/components/customer/Navbar';
import HeroBanner from '@/components/customer/HeroBanner';
import OrderTracker from '@/components/customer/OrderTracker';
import CategoryTabs from '@/components/customer/CategoryTabs';
import MenuCard from '@/components/customer/MenuCard';
import Footer from '@/components/customer/Footer';
import { ShoppingBag, Search, X } from 'lucide-react';

export default function CustomerPage() {
  const { menus, cart, orders, customer, saveCustomerSession, isHydrated } = useCafe();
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

        // Jika pelanggan sudah pernah isi nama sebelumnya, langsung update nomor mejanya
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

  if (!isHydrated) {
    return <div className="min-h-screen bg-white" />;
  }

  if (!customer) {
    return <WelcomeForm initialTable={scannedTable} />;
  }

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

  // Ambil pesanan terbaru dari meja pelanggan (termasuk yang baru selesai agar form rating muncul)
  const latestActiveOrder = orders.find((o) => o.tableNumber === customer.tableNumber);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-4 pt-3.5 sm:pt-5 pb-6 space-y-3.5 sm:space-y-4">
        <HeroBanner />

        <OrderTracker order={latestActiveOrder} />

        {/* Bar Pencarian + Filter Kategori */}
        <div className="space-y-3 pt-0.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kopi, matcha, croissant, atau makanan..."
              className="w-full pl-10 pr-9 py-2.5 sm:py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="w-6 h-6 rounded-full bg-slate-200/80 text-slate-600 flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <CategoryTabs selected={selectedCategory} onSelect={setSelectedCategory} />
        </div>

        {/* Grid Daftar Menu */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 pt-0.5">
          {filteredMenus.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      </main>

      <Footer />

      {/* Floating Cart Bar menuju halaman /cart */}
      {cart.length > 0 && (
        <div className="fixed bottom-4 inset-x-3.5 sm:inset-x-4 max-w-lg mx-auto z-40">
          <Link
            href="/cart"
            className="w-full bg-white text-slate-900 p-3.5 rounded-2xl shadow-xl border border-slate-200 flex items-center justify-between hover:bg-slate-50 active:scale-95 transition"
          >
            <div className="flex items-center gap-3">
              <div className="relative bg-emerald-100 p-2.5 rounded-xl">
                <ShoppingBag className="w-5 h-5 text-emerald-600" />
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center">
                  {totalQty}
                </span>
              </div>
              <div className="text-left">
                <p className="text-[11px] text-slate-400 font-medium">Total Sementara</p>
                <p className="font-extrabold text-sm sm:text-base text-slate-900">
                  Rp {totalCartPrice.toLocaleString('id-ID')}
                </p>
              </div>
            </div>
            <span className="font-bold text-xs sm:text-sm bg-emerald-600 text-white px-4 py-2.5 rounded-xl">
              Lihat Keranjang &rarr;
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}