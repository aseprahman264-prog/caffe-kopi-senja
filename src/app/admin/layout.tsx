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
      iconBg: 'bg-emerald-100 text-emerald-700',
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
    '/admin': 'Dashboard Penjualan',
    '/admin/orders': 'Antrean Pesanan Meja',
    '/admin/tables': 'Monitor Meja & QR Code',
    '/admin/menus': 'Manajemen Ketersediaan Menu',
    '/admin/reports': 'Laporan Penjualan & Rekap Shift',
    '/admin/settings': 'Pengaturan Identitas & Profil Kafe',
  };

  return (
    <>
      {!isReady && <BrandLoader subtitle="Memuat Sistem Kasir..." />}

      {isReady && !staffName && <AdminLogin onSuccess={handleLoginSuccess} />}

      <div
        className={
          isAuthenticated
            ? 'min-h-screen bg-[#F4F7F4] pb-24 md:pb-8 relative overflow-x-clip'
            : 'hidden'
        }
      >
        {/* Background Gelombang & Siluet Daun FIXED */}
        <svg
          viewBox="0 0 820 360"
          className="fixed top-0 right-0 w-[640px] lg:w-[860px] h-auto pointer-events-none select-none z-0"
          aria-hidden="true"
        >
          <path
            d="M140 0 C 230 105, 410 115, 530 185 C 635 245, 730 265, 820 280 L 820 0 Z"
            fill="#DCECD9"
            fillOpacity="0.72"
          />
          <path
            d="M360 0 C 440 85, 595 95, 820 190 L 820 0 Z"
            fill="#C7E3C2"
            fillOpacity="0.65"
          />
          <path
            d="M342 84 C 315 58, 332 22, 368 38 C 384 64, 368 92, 342 84 Z"
            fill="#B7D9B1"
            fillOpacity="0.65"
          />
          <path
            d="M344 81 L 366 41"
            stroke="#98C491"
            strokeOpacity="0.6"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M748 165 C 712 148, 715 108, 756 115 C 782 132, 776 168, 748 165 Z"
            fill="#A6CF9F"
            fillOpacity="0.55"
          />
          <path
            d="M750 162 L 755 119"
            stroke="#84B87C"
            strokeOpacity="0.55"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>

        {/* Tombol Toggle Sidebar Menempel di Garis Perbatasan Sidebar & Halaman */}
        <button
          type="button"
          onClick={toggleSidebar}
          title={isSidebarCollapsed ? 'Buka Sidebar' : 'Tutup Sidebar'}
          aria-label={isSidebarCollapsed ? 'Buka Sidebar' : 'Tutup Sidebar'}
          className={`hidden md:flex fixed top-6 -translate-x-1/2 z-40 w-7 h-7 rounded-full bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200/90 shadow-md items-center justify-center transition-all duration-300 cursor-pointer ${
            isSidebarCollapsed ? 'md:left-20' : 'md:left-64 lg:left-[264px]'
          }`}
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen className="w-3.5 h-3.5" />
          ) : (
            <PanelLeftClose className="w-3.5 h-3.5" />
          )}
        </button>

        {/* SIDEBAR HIJAU TUA FIXED */}
        <aside
          className={`hidden md:flex bg-gradient-to-b from-[#074E22] via-[#0A5E2A] to-[#084A20] text-white flex-col justify-start fixed top-0 left-0 bottom-0 z-30 overflow-hidden shadow-lg transition-all duration-300 ${
            isSidebarCollapsed ? 'w-20 p-3' : 'w-64 lg:w-[264px] px-4 pt-3.5 pb-4'
          }`}
        >
          {!isSidebarCollapsed && (
            <svg
              viewBox="0 0 260 150"
              className="w-full h-36 absolute bottom-0 inset-x-0 z-0 opacity-95 pointer-events-none select-none"
              aria-hidden="true"
            >
              <path
                d="M0 95 Q 75 65, 145 105 T 260 88 L 260 150 L 0 150 Z"
                fill="#1E8E3E"
                fillOpacity="0.55"
              />
              <path
                d="M0 115 Q 90 92, 175 120 T 260 110 L 260 150 L 0 150 Z"
                fill="#4CAF50"
                fillOpacity="0.5"
              />
              <path
                d="M-6 42 C 26 24, 54 44, 34 68 C 16 78, -4 62, -6 42 Z"
                fill="#2E9E44"
                fillOpacity="0.7"
              />
              <path
                d="M2 52 L 32 48"
                stroke="#81C784"
                strokeOpacity="0.6"
                strokeWidth="1.5"
              />
              <g transform="translate(26, 114) rotate(-25)">
                <ellipse cx="0" cy="0" rx="13" ry="9" fill="#4E2A14" />
                <path d="M-9 0 Q 0 3, 9 0" stroke="#2B1508" strokeWidth="1.8" fill="none" />
              </g>
              <g transform="translate(46, 126) rotate(20)">
                <ellipse cx="0" cy="0" rx="12" ry="8.5" fill="#63361B" />
                <path d="M-8 0 Q 0 -3, 8 0" stroke="#2B1508" strokeWidth="1.8" fill="none" />
              </g>
              <g transform="translate(20, 134) rotate(12)">
                <ellipse cx="0" cy="0" rx="11" ry="7.5" fill="#3E200E" />
                <path d="M-7 0 Q 0 2.5, 7 0" stroke="#1E0E05" strokeWidth="1.6" fill="none" />
              </g>
            </svg>
          )}

          {/* Bagian Atas Sidebar */}
          <div className="relative z-10 space-y-5">
            <div className="pb-3.5 border-b border-white/15 flex flex-col items-center text-center">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.posTitle}
                  className={`${
                    isSidebarCollapsed ? 'w-10 h-10 rounded-2xl' : 'w-14 h-14 rounded-2xl'
                  } object-cover border-2 border-white/25 shadow-md shrink-0 transition-all`}
                />
              ) : (
                <div
                  className={`${
                    isSidebarCollapsed ? 'w-10 h-10 rounded-2xl' : 'w-14 h-14 rounded-2xl'
                  } bg-white/15 border border-white/20 text-amber-200 flex items-center justify-center shrink-0 transition-all`}
                >
                  <Coffee className={isSidebarCollapsed ? 'w-5 h-5' : 'w-7 h-7'} />
                </div>
              )}

              {!isSidebarCollapsed && (
                <div className="mt-2 w-full px-1 space-y-1.5">
                  <span className="font-semibold text-white text-[15px] leading-tight block">
                    {settings.posTitle}
                  </span>
                  <div className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[11.5px] text-emerald-50 max-w-full shadow-2xs">
                    <UserCheck className="w-3.5 h-3.5 text-lime-300 shrink-0" />
                    <span className="truncate font-medium">{displayStaffName}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Menu Navigasi dengan Jarak Lebih Renggang */}
            <nav className="space-y-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={isSidebarCollapsed ? item.label : undefined}
                    className={`relative w-full flex items-center rounded-full text-xs lg:text-[13.5px] font-medium transition ${
                      isSidebarCollapsed ? 'justify-center p-3' : 'justify-between px-4 py-3'
                    } ${
                      isActive
                        ? 'bg-[#25A244] text-white font-semibold shadow-sm'
                        : 'text-emerald-50/90 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3.5">
                      <Icon
                        className={`w-[18px] h-[18px] shrink-0 ${
                          isActive ? 'text-white' : 'text-emerald-200'
                        }`}
                      />
                      {!isSidebarCollapsed && <span>{item.label}</span>}
                    </span>

                    {!isSidebarCollapsed && item.badge && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                          item.badgeType === 'alert'
                            ? 'bg-rose-500 text-white'
                            : 'bg-white/15 text-emerald-50'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}

                    {isSidebarCollapsed && item.badgeType === 'alert' && item.badge && (
                      <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[9px] font-semibold min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow-2xs">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Tagline Bawah Sidebar */}
          <div className="relative z-10 mt-auto pb-3">
            {!isSidebarCollapsed && (
              <p className="text-center italic font-serif text-amber-100/95 text-sm leading-snug drop-shadow-xs">
                Nikmati
                <br />
                Setiap Seduhan
              </p>
            )}
          </div>
        </aside>

        {/* Konten Utama Kanan */}
        <div
          className={`flex-1 flex flex-col min-w-0 relative z-10 transition-all duration-300 ${
            isSidebarCollapsed ? 'md:pl-20' : 'md:pl-64 lg:pl-[264px]'
          }`}
        >
          <header className="sticky top-0 z-20 bg-[#F4F7F4]/80 backdrop-blur-md px-3.5 sm:px-6 pt-3.5 pb-2.5">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0 md:pl-2">
                {settings.logoUrl ? (
                  <img
                    src={settings.logoUrl}
                    alt={settings.posTitle}
                    className="md:hidden w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="md:hidden w-9 h-9 rounded-xl bg-emerald-700 text-amber-200 flex items-center justify-center shrink-0">
                    <Coffee className="w-5 h-5" />
                  </div>
                )}

                <div className="min-w-0">
                  <h1 className="text-base sm:text-xl font-semibold text-slate-900 tracking-tight truncate">
                    {pageTitleMap[pathname] || settings.posTitle}
                  </h1>
                  <p className="text-[11px] sm:text-xs text-slate-500 font-normal flex items-center gap-1.5 truncate">
                    <span>Ringkasan operasional &bull; Kasir:</span>
                    <span className="inline-flex items-center gap-1 text-emerald-800 font-medium truncate">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{displayStaffName}</span>
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleQuickToggleStore}
                  title="Klik untuk Buka / Tutup Toko Cepat"
                  className={`px-3 py-2 rounded-full border text-xs font-medium flex items-center gap-1.5 shadow-2xs transition cursor-pointer ${
                    storeStatusInfo.isOpen
                      ? 'bg-white/95 border-emerald-200/90 text-emerald-800 hover:bg-emerald-50'
                      : 'bg-rose-50/95 border-rose-200 text-rose-700 hover:bg-rose-100'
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
                  className={`p-2 rounded-full border shadow-2xs transition cursor-pointer ${
                    isSoundMuted
                      ? 'bg-white/95 border-slate-200 text-slate-400'
                      : 'bg-white/95 border-amber-200 text-amber-600'
                  }`}
                >
                  {isSoundMuted ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => setIsManualPosOpen(true)}
                  className="px-3.5 py-2 rounded-full bg-[#1E8E3E] hover:bg-[#167330] text-white text-xs font-medium flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Kasir</span>
                </button>

                <Link
                  href="/?preview=admin"
                  target="_blank"
                  title="Preview Halaman Utama"
                  aria-label="Preview Halaman Utama"
                  className="p-2 rounded-full bg-white/95 hover:bg-teal-50 border border-teal-200/90 text-teal-700 shadow-2xs transition"
                >
                  <Store className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  title="Keluar Shift"
                  aria-label="Keluar Shift"
                  className="p-2 rounded-full bg-rose-50/95 hover:bg-rose-100 border border-rose-200 text-rose-700 shadow-2xs active:scale-95 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-2 sm:pt-3">
            {children}
          </main>
        </div>

        {/* Bottom Navigation Mobile */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200/90 px-1 py-1.5">
          <div className="grid grid-cols-6 gap-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1.5 rounded-xl flex flex-col items-center justify-center gap-1 text-[9px] font-medium border transition ${
                    isActive ? `${item.activeRing} font-semibold` : 'border-transparent text-slate-500'
                  }`}
                >
                  <div className="relative">
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center ${item.iconBg}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    {item.badgeType === 'alert' && item.badge && (
                      <span className="absolute -top-1 -right-1.5 bg-rose-500 text-white text-[9px] font-semibold min-w-4 h-4 px-1 rounded-full flex items-center justify-center">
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

      <ManualPosModal isOpen={isManualPosOpen} onClose={() => setIsManualPosOpen(false)} />
    </>
  );
}