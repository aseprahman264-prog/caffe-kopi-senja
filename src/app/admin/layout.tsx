'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCafe } from '@/context/CafeContext';
import AdminLogin from '@/components/admin/AdminLogin';
import BrandLoader from '@/components/common/BrandLoader';
import ManualPosModal from '@/components/admin/ManualPosModal';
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
  QrCode,
  PanelLeftClose,
  PanelLeftOpen,
  Bell,
  BellOff,
  PlusCircle,
  Power,
  UserCheck,
} from 'lucide-react';

const SIDEBAR_STORAGE_KEY = 'cafe_admin_sidebar_collapsed_v1';
const SOUND_MUTE_STORAGE_KEY = 'cafe_admin_sound_muted_v1';

function playNewOrderChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    [587.33, 880].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.18, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.45);
    });
  } catch {
    // Abaikan jika browser memblokir autoplay audio sebelum interaksi
  }
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { menus, orders, settings, storeStatusInfo, updateSettings, isHydrated } = useCafe();
  const [staffName, setStaffName] = useState<string | null>(null);
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(false);
  const [isManualPosOpen, setIsManualPosOpen] = useState<boolean>(false);

  const prevPendingCountRef = useRef<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    const syncClientState = async () => {
      const savedStaff = sessionStorage.getItem('cafe_admin_staff');
      if (savedStaff) setStaffName(savedStaff);

      try {
        if (localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true') {
          setIsSidebarCollapsed(true);
        }
        if (localStorage.getItem(SOUND_MUTE_STORAGE_KEY) === 'true') {
          setIsSoundMuted(true);
        }
      } catch {
        // Abaikan jika localStorage tidak tersedia
      }

      await new Promise((resolve) => setTimeout(resolve, 950));
      if (isMounted) setIsAuthChecked(true);
    };

    syncClientState();
    return () => {
      isMounted = false;
    };
  }, []);

  // Prioritaskan nama kasir aktif dari Pengaturan (Tim Shift) agar tidak tertahan label default login
  const activeCashierName = settings.activeCashier?.trim();
  const displayStaffName =
    activeCashierName && activeCashierName !== 'Kasir Utama'
      ? activeCashierName
      : staffName && !staffName.startsWith('Kasir Utama')
      ? staffName
      : activeCashierName || staffName || 'Kasir Utama';

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;

  useEffect(() => {
    if (!isHydrated || !staffName) return;
    if (
      prevPendingCountRef.current !== null &&
      pendingOrdersCount > prevPendingCountRef.current &&
      !isSoundMuted
    ) {
      playNewOrderChime();
    }
    prevPendingCountRef.current = pendingOrdersCount;
  }, [pendingOrdersCount, isHydrated, staffName, isSoundMuted]);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {}
      return next;
    });
  };

  const toggleSoundMute = () => {
    setIsSoundMuted((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_MUTE_STORAGE_KEY, String(next));
      } catch {}
      if (!next) playNewOrderChime();
      return next;
    });
  };

  const handleQuickToggleStore = async () => {
    const nextMode = storeStatusInfo.isOpen ? 'closed' : 'open';
    await updateSettings({
      ...settings,
      storeMode: nextMode,
    });
  };

  const handleLoginSuccess = async (name: string) => {
    const cleanInput = name.trim();
    const isGenericLabel = !cleanInput || cleanInput.startsWith('Kasir Utama');
    const resolvedName =
      isGenericLabel && settings.activeCashier
        ? settings.activeCashier
        : cleanInput || settings.activeCashier || 'Kasir Utama';

    setStaffName(resolvedName);
    sessionStorage.setItem('cafe_admin_staff', resolvedName);

    if (!isGenericLabel && resolvedName !== settings.activeCashier) {
      const nextCashiers = settings.cashiers.some(
        (c) => c.toLowerCase() === resolvedName.toLowerCase()
      )
        ? settings.cashiers
        : [...settings.cashiers, resolvedName];

      await updateSettings({
        ...settings,
        cashiers: nextCashiers,
        activeCashier: resolvedName,
      });
    }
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
      href: '/admin/tables',
      label: 'QR & Status Meja',
      shortLabel: 'Meja QR',
      icon: QrCode,
      iconBg: 'bg-teal-100 text-teal-600',
      activeRing: 'bg-teal-50 text-teal-900 border-teal-200',
      badge: null,
      badgeType: 'neutral' as const,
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
    '/admin/tables': 'Monitor Meja & QR Code',
    '/admin/menus': 'Manajemen Ketersediaan Menu',
    '/admin/reports': 'Laporan Penjualan & Rekap Shift',
    '/admin/settings': 'Pengaturan Identitas & Branding Aplikasi',
  };

  return (
    <>
      {!isReady && <BrandLoader subtitle="Memuat Sistem Kasir..." />}

      {isReady && !staffName && <AdminLogin onSuccess={handleLoginSuccess} />}

      <div
        className={
          isAuthenticated
            ? 'min-h-screen bg-slate-50/50 flex flex-col md:flex-row pb-24 md:pb-0'
            : 'hidden'
        }
      >
        {/* Sidebar Desktop Collapsible */}
        <aside
          className={`hidden md:flex bg-white border-r border-slate-200/80 flex-col justify-between sticky top-0 h-screen shrink-0 transition-all duration-300 ${
            isSidebarCollapsed ? 'w-20 p-3' : 'w-64 lg:w-72 p-5'
          }`}
        >
          <div className="space-y-5">
            <div
              className={`flex items-center pb-4 border-b border-slate-100 ${
                isSidebarCollapsed ? 'justify-center' : 'justify-between gap-2'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {settings.logoUrl ? (
                  <img
                    src={settings.logoUrl}
                    alt={settings.posTitle}
                    className="w-10 h-10 rounded-2xl object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <Coffee className="w-5 h-5" />
                  </div>
                )}

                {!isSidebarCollapsed && (
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-extrabold text-slate-900 text-sm lg:text-base truncate">
                        {settings.posTitle}
                      </span>
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1 truncate mt-0.5">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Kasir Shift:</span>
                      <span className="font-bold text-slate-700 truncate">{displayStaffName}</span>
                    </p>
                  </div>
                )}
              </div>

              {!isSidebarCollapsed && (
                <button
                  type="button"
                  onClick={toggleSidebar}
                  title="Tutup Sidebar"
                  aria-label="Tutup Sidebar"
                  className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200/70 transition shrink-0 cursor-pointer"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              )}
            </div>

            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={isSidebarCollapsed ? item.label : undefined}
                    className={`relative w-full flex items-center rounded-2xl text-xs lg:text-sm font-extrabold border transition ${
                      isSidebarCollapsed ? 'justify-center p-2' : 'justify-between px-3 py-2.5'
                    } ${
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
                      {!isSidebarCollapsed && <span>{item.label}</span>}
                    </span>

                    {!isSidebarCollapsed && item.badge && (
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

                    {isSidebarCollapsed && item.badgeType === 'alert' && item.badge && (
                      <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-extrabold min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow-2xs">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-2 pt-4 border-t border-slate-100">
            <Link
              href="/?preview=admin"
              target="_blank"
              title={isSidebarCollapsed ? 'Preview Halaman Utama' : undefined}
              className={`w-full flex items-center rounded-2xl bg-slate-50/80 hover:bg-teal-50/70 border border-slate-200/80 hover:border-teal-200 text-slate-800 text-xs font-extrabold transition ${
                isSidebarCollapsed ? 'justify-center p-2' : 'gap-3 px-3 py-2.5'
              }`}
            >
              <span className="w-8 h-8 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
                <Store className="w-4 h-4" />
              </span>
              {!isSidebarCollapsed && <span>Preview Halaman Utama</span>}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              title={isSidebarCollapsed ? 'Keluar Shift' : undefined}
              className={`w-full flex items-center rounded-2xl bg-rose-50/60 hover:bg-rose-100/80 border border-rose-200/80 text-rose-700 text-xs font-extrabold active:scale-95 transition cursor-pointer ${
                isSidebarCollapsed ? 'justify-center p-2' : 'gap-3 px-3 py-2.5'
              }`}
            >
              <span className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <LogOut className="w-4 h-4" />
              </span>
              {!isSidebarCollapsed && <span>Keluar Shift</span>}
            </button>
          </div>
        </aside>

        {/* Konten Utama Kanan */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-30 bg-white border-b border-slate-100 px-4 py-3">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={toggleSidebar}
                  title={isSidebarCollapsed ? 'Buka Sidebar' : 'Tutup Sidebar'}
                  aria-label={isSidebarCollapsed ? 'Buka Sidebar' : 'Tutup Sidebar'}
                  className="hidden md:flex w-9 h-9 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 border border-slate-200/80 items-center justify-center transition shrink-0 cursor-pointer"
                >
                  {isSidebarCollapsed ? (
                    <PanelLeftOpen className="w-4 h-4" />
                  ) : (
                    <PanelLeftClose className="w-4 h-4" />
                  )}
                </button>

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
                  <p className="text-[11px] text-slate-400 font-medium flex items-center gap-1 truncate mt-0.5">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Kasir Shift:</span>
                    <span className="text-emerald-700 font-bold truncate">{displayStaffName}</span>
                  </p>
                </div>
              </div>

              {/* Aksi Cepat Header: Status Toko, Suara Notifikasi, Kasir Walk-in */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleQuickToggleStore}
                  title="Klik untuk Buka / Tutup Toko Cepat"
                  className={`px-2.5 py-2 rounded-xl border text-[11px] font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                    storeStatusInfo.isOpen
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                      : 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {storeStatusInfo.isOpen ? 'Toko Buka' : 'Toko Tutup'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleSoundMute}
                  title={isSoundMuted ? 'Nyalakan Suara Pesanan' : 'Bisukan Suara Pesanan'}
                  className={`p-2 rounded-xl border transition cursor-pointer ${
                    isSoundMuted
                      ? 'bg-slate-50 border-slate-200 text-slate-400'
                      : 'bg-amber-50 border-amber-200 text-amber-600'
                  }`}
                >
                  {isSoundMuted ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setIsManualPosOpen(true)}
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Kasir</span>
                </button>

                <div className="flex items-center gap-1.5 md:hidden">
                  <Link
                    href="/?preview=admin"
                    target="_blank"
                    aria-label="Preview Halaman Utama"
                    className="p-2 rounded-xl bg-teal-50 border border-teal-200 text-teal-600 active:scale-95 transition"
                  >
                    <Store className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Keluar"
                    className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 active:scale-95 transition"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-4 sm:pt-6">
            {children}
          </main>
        </div>

        {/* Bottom Navigation Mobile (6 Menu) */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200/90 px-1 py-1.5">
          <div className="grid grid-cols-6 gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[9px] font-extrabold border transition ${
                    isActive ? item.activeRing : 'border-transparent text-slate-500'
                  }`}
                >
                  <div className="relative">
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center ${item.iconBg}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    {item.badgeType === 'alert' && item.badge && (
                      <span className="absolute -top-1 -right-1.5 bg-rose-500 text-white text-[9px] font-extrabold min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="truncate max-w-full px-0.5">{item.shortLabel}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Modal POS Kasir Walk-in */}
      <ManualPosModal isOpen={isManualPosOpen} onClose={() => setIsManualPosOpen(false)} />
    </>
  );
}