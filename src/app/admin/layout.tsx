'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCafe } from '@/context/CafeContext';
import AdminLogin from '@/components/admin/AdminLogin';
import {
  Coffee,
  LogOut,
  LayoutDashboard,
  ClipboardList,
  UtensilsCrossed,
  BarChart3,
  Settings,
  Store,
  Sparkles,
  Loader2,
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { menus, orders, settings, isHydrated } = useCafe();
  const [staffName, setStaffName] = useState<string | null>(null);
  const [isAuthChecked, setIsAuthChecked] = useState(false);

  useEffect(() => {
    const savedStaff = sessionStorage.getItem('cafe_admin_staff');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (savedStaff) setStaffName(savedStaff);
    setIsAuthChecked(true);
  }, []);

  const handleLoginSuccess = (name: string) => {
    setStaffName(name);
    sessionStorage.setItem('cafe_admin_staff', name);
  };

  const handleLogout = () => {
    setStaffName(null);
    sessionStorage.removeItem('cafe_admin_staff');
  };

  const isReady = isHydrated && isAuthChecked;
  const isAuthenticated = isReady && Boolean(staffName);

  const activeOrdersCount = orders.filter((o) => o.status !== 'completed').length;
  const availableMenusCount = menus.filter((m) => m.available).length;

  const navItems = [
    {
      href: '/admin',
      label: 'Dashboard',
      shortLabel: 'Home',
      icon: LayoutDashboard,
      iconBg: 'bg-emerald-100 text-emerald-600',
      activeRing: 'bg-emerald-50 text-emerald-900 border-emerald-200',
      badge: null,
      badgeType: 'neutral' as const,
    },
    {
      href: '/admin/orders',
      label: 'Pesanan Masuk',
      shortLabel: 'Pesanan',
      icon: ClipboardList,
      iconBg: 'bg-sky-100 text-sky-600',
      activeRing: 'bg-sky-50 text-sky-900 border-sky-200',
      badge: activeOrdersCount > 0 ? String(activeOrdersCount) : null,
      badgeType: 'alert' as const,
    },
    {
      href: '/admin/menus',
      label: 'Stok Menu',
      shortLabel: 'Menu',
      icon: UtensilsCrossed,
      iconBg: 'bg-amber-100 text-amber-600',
      activeRing: 'bg-amber-50 text-amber-900 border-amber-200',
      badge: `${availableMenusCount}/${menus.length}`,
      badgeType: 'neutral' as const,
    },
    {
      href: '/admin/reports',
      label: 'Laporan Shift',
      shortLabel: 'Laporan',
      icon: BarChart3,
      iconBg: 'bg-violet-100 text-violet-600',
      activeRing: 'bg-violet-50 text-violet-900 border-violet-200',
      badge: null,
      badgeType: 'neutral' as const,
    },
    {
      href: '/admin/settings',
      label: 'Pengaturan',
      shortLabel: 'Setting',
      icon: Settings,
      iconBg: 'bg-rose-100 text-rose-600',
      activeRing: 'bg-rose-50 text-rose-900 border-rose-200',
      badge: null,
      badgeType: 'neutral' as const,
    },
  ];

  const pageTitleMap: Record<string, string> = {
    '/admin': 'Dashboard Utama Kasir',
    '/admin/orders': 'Antrean Pesanan Meja',
    '/admin/menus': 'Manajemen Ketersediaan Menu',
    '/admin/reports': 'Laporan Penjualan & Rekap Shift',
    '/admin/settings': 'Pengaturan Identitas & Branding Aplikasi',
  };

  return (
    <>
      {/* 1. Loading Screen Spinner di Tengah Layar */}
      {!isReady && (
        <div className="min-h-screen bg-slate-50/80 flex flex-col items-center justify-center p-4">
          <div className="bg-white border border-slate-200/80 rounded-3xl p-7 shadow-sm flex flex-col items-center text-center space-y-3 max-w-xs w-full">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Loader2 className="w-7 h-7 animate-spin" />
            </div>
            <p className="text-xs font-extrabold text-slate-700 tracking-wide">Memuat Sistem Kasir...</p>
          </div>
        </div>
      )}

      {/* 2. Gerbang Login Kasir */}
      {isReady && !staffName && <AdminLogin onSuccess={handleLoginSuccess} />}

      {/* 3. Shell Utama Admin */}
      <div className={isAuthenticated ? 'min-h-screen bg-slate-50/70 flex flex-col md:flex-row pb-24 md:pb-0' : 'hidden'}>
        {/* SIDEBAR TABLET & DESKTOP */}
        <aside className="hidden md:flex md:w-64 lg:w-72 bg-white border-r border-slate-200/80 flex-col justify-between sticky top-0 h-screen p-5 shrink-0">
          <div className="space-y-6">
            {/* Brand Logo & Nama POS Dinamis dari Settings */}
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.posTitle}
                  className="w-11 h-11 rounded-2xl object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <Coffee className="w-6 h-6" />
                </div>
              )}
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="font-extrabold text-slate-900 text-sm lg:text-base truncate">
                    {settings.posTitle}
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                </div>
                <p className="text-[11px] text-slate-500 font-medium truncate">{staffName}</p>
              </div>
            </div>

            {/* Menu Navigasi dengan Wadah Ikon Warna-Warni */}
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-2xl text-xs lg:text-sm font-extrabold border transition ${
                      isActive
                        ? `${item.activeRing} shadow-2xs`
                        : 'border-transparent text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span>{item.label}</span>
                    </span>

                    {item.badge && (
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${
                          item.badgeType === 'alert'
                            ? 'bg-rose-500 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Footer Sidebar dengan Ikon Warna-Warni */}
          <div className="space-y-2 pt-4 border-t border-slate-100">
            <Link
              href="/?preview=admin"
              target="_blank"
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-slate-50/80 hover:bg-teal-50/70 border border-slate-200/80 hover:border-teal-200 text-slate-800 text-xs font-extrabold transition"
            >
              <span className="w-8 h-8 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
                <Store className="w-4 h-4" />
              </span>
              <span>Preview Halaman Utama</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-rose-50/60 hover:bg-rose-100/80 border border-rose-200/80 text-rose-700 text-xs font-extrabold active:scale-95 transition cursor-pointer"
            >
              <span className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <LogOut className="w-4 h-4" />
              </span>
              <span>Keluar Shift</span>
            </button>
          </div>
        </aside>

        {/* KONTEN UTAMA */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-30 bg-white border-b border-slate-100 px-4 py-3">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {settings.logoUrl ? (
                  <img
                    src={settings.logoUrl}
                    alt={settings.posTitle}
                    className="md:hidden w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="md:hidden w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <Coffee className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <h1 className="text-sm sm:text-lg font-extrabold text-slate-900 truncate">
                    {pageTitleMap[pathname] || settings.posTitle}
                  </h1>
                  <p className="text-[11px] text-slate-400 font-medium truncate">
                    Shift Aktif: <span className="text-emerald-700 font-bold">{staffName}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 md:hidden">
                <Link
                  href="/?preview=admin"
                  target="_blank"
                  aria-label="Preview Halaman Utama"
                  className="p-2.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-600 active:scale-95 transition"
                >
                  <Store className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Keluar"
                  className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 active:scale-95 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-4 sm:pt-6">
            {children}
          </main>
        </div>

        {/* BOTTOM NAVIGATION BAR (5 Menu Berikon Warna-Warni untuk Android) */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200/90 px-1 py-1.5">
          <div className="grid grid-cols-5 gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[10px] font-extrabold border transition ${
                    isActive ? item.activeRing : 'border-transparent text-slate-500'
                  }`}
                >
                  <div className="relative">
                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center ${item.iconBg}`}>
                      <Icon className="w-4 h-4" />
                    </span>
                    {item.badgeType === 'alert' && item.badge && (
                      <span className="absolute -top-1 -right-1.5 bg-rose-500 text-white text-[9px] font-extrabold min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span>{item.shortLabel}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </>
  );
}