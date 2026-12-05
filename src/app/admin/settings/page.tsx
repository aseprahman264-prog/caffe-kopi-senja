'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  useCafe,
  DEFAULT_SETTINGS,
  CafeSettings,
  StoreOperatingMode,
  SpecialHoliday,
  PromoVoucher,
} from '@/context/CafeContext';
import BrandLoader from '@/components/common/BrandLoader';
import AdminActionFeedback, {
  AdminFeedbackData,
} from '@/components/admin/AdminActionFeedback';
import BrandingSettingsTab from '@/components/admin/settings/BrandingSettingsTab';
import OperationsSettingsTab from '@/components/admin/settings/OperationsSettingsTab';
import ShiftTeamSettingsTab from '@/components/admin/settings/ShiftTeamSettingsTab';
import VouchersSettingsTab from '@/components/admin/settings/VouchersSettingsTab';
import {
  Store,
  Coffee,
  Save,
  RotateCcw,
  ExternalLink,
  Palette,
  Clock,
  Users,
  TicketPercent,
  Eye,
  Activity,
  UserCheck,
  ShieldCheck,
} from 'lucide-react';

type SettingsTabKey = 'branding' | 'operations' | 'team' | 'vouchers';

export default function AdminSettingsPage() {
  const { settings, updateSettings, isHydrated } = useCafe();
  const [feedback, setFeedback] = useState<AdminFeedbackData | null>(null);
  const [resetVersion, setResetVersion] = useState(0);

  if (!isHydrated) {
    return <BrandLoader subtitle="Memuat Pengaturan Kafe..." />;
  }

  return (
    <>
      <AdminActionFeedback
        feedback={feedback}
        onClose={() => setFeedback(null)}
      />

      <SettingsForm
        key={resetVersion}
        initialSettings={settings}
        onSave={async (newSettings) => {
          // Langsung tampilkan Spinner Orbit secara instan tanpa menunggu penyimpanan selesai
          setFeedback({
            id: Date.now(),
            type: 'success',
            loadingText: 'Menyimpan Pengaturan...',
            title: 'Pengaturan Disimpan!',
            message:
              'Identitas kafe, alamat & kontak, tampilan banner, jadwal buka & hari libur, tim shift, dan voucher berhasil diperbarui.',
          });
          if (newSettings.activeCashier) {
            sessionStorage.setItem('cafe_admin_staff', newSettings.activeCashier);
          }
          await updateSettings(newSettings);
        }}
        onReset={async () => {
          setFeedback({
            id: Date.now(),
            type: 'warning',
            loadingText: 'Mereset Pengaturan...',
            title: 'Kembali ke Bawaan Awal',
            message:
              'Seluruh identitas kafe dan pengaturan aplikasi telah dikembalikan ke konfigurasi default.',
          });
          await updateSettings({
            ...DEFAULT_SETTINGS,
            categories: settings.categories || DEFAULT_SETTINGS.categories,
            occupiedTables: settings.occupiedTables || [],
            tableGuests: settings.tableGuests || {},
          });
          setResetVersion((v) => v + 1);
        }}
      />
    </>
  );
}

function SettingsForm({
  initialSettings,
  onSave,
  onReset,
}: {
  initialSettings: CafeSettings;
  onSave: (newSettings: CafeSettings) => Promise<void>;
  onReset: () => Promise<void>;
}) {
  const [activeTab, setActiveTab] = useState<SettingsTabKey>('branding');

  // Tab 1: Branding, Profil Lokasi & Teks Banner
  const [cafeName, setCafeName] = useState(initialSettings.cafeName);
  const [posTitle, setPosTitle] = useState(initialSettings.posTitle);
  const [tagline, setTagline] = useState(initialSettings.tagline);
  const [address, setAddress] = useState(
    initialSettings.address ?? DEFAULT_SETTINGS.address ?? ''
  );
  const [whatsapp, setWhatsapp] = useState(
    initialSettings.whatsapp ?? DEFAULT_SETTINGS.whatsapp ?? ''
  );
  const [instagram, setInstagram] = useState(
    initialSettings.instagram ?? DEFAULT_SETTINGS.instagram ?? ''
  );
  const [facilities, setFacilities] = useState<string[]>(
    initialSettings.facilities && initialSettings.facilities.length > 0
      ? initialSettings.facilities
      : DEFAULT_SETTINGS.facilities || []
  );
  const [logoUrl, setLogoUrl] = useState(initialSettings.logoUrl);
  const [heroBanners, setHeroBanners] = useState<string[]>(initialSettings.heroBanners || []);
  const [showHeroText, setShowHeroText] = useState<boolean>(
    initialSettings.showHeroText !== undefined ? initialSettings.showHeroText : true
  );
  const [heroBadge, setHeroBadge] = useState(
    initialSettings.heroBadge ?? DEFAULT_SETTINGS.heroBadge
  );
  const [heroTitle, setHeroTitle] = useState(
    initialSettings.heroTitle ?? DEFAULT_SETTINGS.heroTitle
  );
  const [heroSubtitle, setHeroSubtitle] = useState(
    initialSettings.heroSubtitle ?? DEFAULT_SETTINGS.heroSubtitle
  );
  const [wifiPassword, setWifiPassword] = useState(
    initialSettings.wifiPassword || DEFAULT_SETTINGS.wifiPassword
  );

  // Tab 2: Operasional, Jam Buka/Tutup & Hari Libur
  const [storeMode, setStoreMode] = useState<StoreOperatingMode>(
    initialSettings.storeMode || 'auto'
  );
  const [openTime, setOpenTime] = useState(initialSettings.openTime || '08:00');
  const [closeTime, setCloseTime] = useState(initialSettings.closeTime || '22:00');
  const [closedMessage, setClosedMessage] = useState(
    initialSettings.closedMessage || DEFAULT_SETTINGS.closedMessage
  );
  const [weeklyHolidays, setWeeklyHolidays] = useState<number[]>(
    initialSettings.weeklyHolidays || []
  );
  const [specialHolidays, setSpecialHolidays] = useState<SpecialHoliday[]>(
    initialSettings.specialHolidays || []
  );
  const [tableCount, setTableCount] = useState(String(initialSettings.tableCount));
  const [adminPin, setAdminPin] = useState(initialSettings.adminPin);

  // Tab 3: Tim Shift
  const [cashiers, setCashiers] = useState<string[]>(
    initialSettings.cashiers && initialSettings.cashiers.length > 0
      ? initialSettings.cashiers
      : DEFAULT_SETTINGS.cashiers
  );
  const [managers, setManagers] = useState<string[]>(
    initialSettings.managers && initialSettings.managers.length > 0
      ? initialSettings.managers
      : DEFAULT_SETTINGS.managers
  );
  const [activeCashier, setActiveCashier] = useState<string>(
    initialSettings.activeCashier || initialSettings.cashiers?.[0] || DEFAULT_SETTINGS.activeCashier
  );
  const [activeManager, setActiveManager] = useState<string>(
    initialSettings.activeManager || initialSettings.managers?.[0] || DEFAULT_SETTINGS.activeManager
  );

  // Tab 4: Kode Voucher
  const [vouchers, setVouchers] = useState<PromoVoucher[]>(
    initialSettings.vouchers || DEFAULT_SETTINGS.vouchers
  );

  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setIsSaving(true);
    try {
      const parsedTables = Math.max(1, Math.min(100, Number(tableCount) || 15));
      const cleanCashiers = cashiers.length > 0 ? cashiers : DEFAULT_SETTINGS.cashiers;
      const cleanManagers = managers.length > 0 ? managers : DEFAULT_SETTINGS.managers;
      const resolvedCashier = cleanCashiers.includes(activeCashier)
        ? activeCashier
        : cleanCashiers[0];
      const resolvedManager = cleanManagers.includes(activeManager)
        ? activeManager
        : cleanManagers[0];

      await onSave({
        ...initialSettings,
        cafeName: cafeName.trim() || DEFAULT_SETTINGS.cafeName,
        posTitle: posTitle.trim() || DEFAULT_SETTINGS.posTitle,
        tagline: tagline.trim() || DEFAULT_SETTINGS.tagline,
        address: address.trim(),
        whatsapp: whatsapp.trim(),
        instagram: instagram.trim(),
        facilities,
        logoUrl,
        heroBanners,
        showHeroText,
        heroBadge: heroBadge.trim(),
        heroTitle: heroTitle.trim(),
        heroSubtitle: heroSubtitle.trim(),
        wifiPassword: wifiPassword.trim() || DEFAULT_SETTINGS.wifiPassword,
        tableCount: parsedTables,
        adminPin: adminPin.trim() || '1234',
        categories: initialSettings.categories || DEFAULT_SETTINGS.categories,
        cashiers: cleanCashiers,
        managers: cleanManagers,
        activeCashier: resolvedCashier,
        activeManager: resolvedManager,
        storeMode,
        openTime: openTime || '08:00',
        closeTime: closeTime || '22:00',
        closedMessage: closedMessage.trim() || DEFAULT_SETTINGS.closedMessage,
        weeklyHolidays,
        specialHolidays,
        vouchers,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefault = async () => {
    if (isSaving) return;
    const ok = window.confirm('Kembalikan pengaturan identitas aplikasi ke bawaan awal?');
    if (!ok) return;
    setIsSaving(true);
    try {
      await onReset();
    } finally {
      setIsSaving(false);
    }
  };

  const tabs: Array<{
    key: SettingsTabKey;
    label: string;
    icon: React.ReactNode;
    activeClass: string;
    idleClass: string;
  }> = [
    {
      key: 'branding',
      label: 'Identitas & Profil Kafe',
      icon: <Palette className="w-4 h-4 shrink-0" />,
      activeClass: 'bg-[#1E8E3E] text-white shadow-2xs',
      idleClass: 'text-slate-600 hover:text-emerald-800 hover:bg-emerald-50/80 [&_svg]:text-[#0D6E33]',
    },
    {
      key: 'operations',
      label: 'Jam Buka & Hari Libur',
      icon: <Clock className="w-4 h-4 shrink-0" />,
      activeClass: 'bg-amber-500 text-white shadow-2xs',
      idleClass: 'text-slate-600 hover:text-amber-800 hover:bg-amber-50/80 [&_svg]:text-amber-600',
    },
    {
      key: 'team',
      label: 'Tim Shift (Kasir & Manager)',
      icon: <Users className="w-4 h-4 shrink-0" />,
      activeClass: 'bg-sky-600 text-white shadow-2xs',
      idleClass: 'text-slate-600 hover:text-sky-800 hover:bg-sky-50/80 [&_svg]:text-sky-600',
    },
    {
      key: 'vouchers',
      label: `Kode Voucher (${vouchers.filter((v) => v.active).length})`,
      icon: <TicketPercent className="w-4 h-4 shrink-0" />,
      activeClass: 'bg-violet-600 text-white shadow-2xs',
      idleClass: 'text-slate-600 hover:text-violet-800 hover:bg-violet-50/80 [&_svg]:text-violet-600',
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-5 pb-10">
      {/* Live Preview Ringkas (Full Ikon Lucide Tanpa Emoji) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <Link
          href="/?preview=admin"
          target="_blank"
          className="group bg-white/95 rounded-3xl border border-slate-200/85 hover:border-[#1E8E3E] p-4 flex items-center justify-between gap-3.5 shadow-2xs transition"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt="Logo Pelanggan"
                className="w-11 h-11 rounded-2xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-[#0D6E33] flex items-center justify-center shrink-0">
                <Coffee className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 rounded-full">
                  <Eye className="w-3 h-3 text-[#0D6E33]" />
                  <span>Preview Pelanggan</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-full">
                  <Clock className="w-3 h-3 text-amber-600" />
                  <span>
                    {openTime}–{closeTime} WIB
                  </span>
                </span>
              </div>
              <h3 className="font-semibold text-slate-900 text-sm truncate flex items-center gap-1.5">
                <Coffee className="w-3.5 h-3.5 text-[#0D6E33] shrink-0" />
                <span>{cafeName || 'Nama Kafe'}</span>
              </h3>
            </div>
          </div>

          <span className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-200/70 group-hover:bg-[#1E8E3E] text-[#0D6E33] group-hover:text-white flex items-center justify-center shrink-0 transition">
            <ExternalLink className="w-4 h-4" />
          </span>
        </Link>

        <div className="bg-white/95 rounded-3xl border border-slate-200/85 p-4 flex items-center gap-3.5 shadow-2xs">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt="Logo POS"
              className="w-11 h-11 rounded-2xl object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0 space-y-1">
            <span className="inline-flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200/70 px-2.5 py-0.5 rounded-full">
              <Activity className="w-3 h-3 text-sky-600" />
              <span>Shift Aktif Sekarang</span>
            </span>
            <h3 className="font-semibold text-slate-900 text-sm truncate flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>{posTitle || 'Nama Sistem POS'}</span>
            </h3>
            <div className="flex items-center gap-2 flex-wrap text-xs font-normal text-slate-600">
              <span className="inline-flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-[#0D6E33] shrink-0" />
                <span>Kasir:</span>
                <span className="font-medium text-slate-800">{activeCashier}</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>Manager:</span>
                <span className="font-medium text-slate-800">{activeManager}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Bertab */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-3xl border border-slate-200/85 p-4 sm:p-6 shadow-2xs space-y-6"
      >
        {/* Navigasi Tab dengan Warna Berbeda */}
        <div className="flex flex-wrap gap-2 p-1.5 rounded-3xl bg-slate-100/90 border border-slate-200/60">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 min-w-[155px] px-4 py-2.5 rounded-full text-xs font-medium inline-flex items-center justify-center gap-2 transition cursor-pointer ${
                  isActive ? tab.activeClass : tab.idleClass
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Konten Tab Aktif */}
        <div>
          {activeTab === 'branding' && (
            <BrandingSettingsTab
              cafeName={cafeName}
              setCafeName={setCafeName}
              posTitle={posTitle}
              setPosTitle={setPosTitle}
              tagline={tagline}
              setTagline={setTagline}
              address={address}
              setAddress={setAddress}
              whatsapp={whatsapp}
              setWhatsapp={setWhatsapp}
              instagram={instagram}
              setInstagram={setInstagram}
              facilities={facilities}
              setFacilities={setFacilities}
              wifiPassword={wifiPassword}
              setWifiPassword={setWifiPassword}
              logoUrl={logoUrl}
              setLogoUrl={setLogoUrl}
              heroBanners={heroBanners}
              setHeroBanners={setHeroBanners}
              showHeroText={showHeroText}
              setShowHeroText={setShowHeroText}
              heroBadge={heroBadge}
              setHeroBadge={setHeroBadge}
              heroTitle={heroTitle}
              setHeroTitle={setHeroTitle}
              heroSubtitle={heroSubtitle}
              setHeroSubtitle={setHeroSubtitle}
            />
          )}

          {activeTab === 'operations' && (
            <OperationsSettingsTab
              storeMode={storeMode}
              setStoreMode={setStoreMode}
              openTime={openTime}
              setOpenTime={setOpenTime}
              closeTime={closeTime}
              setCloseTime={setCloseTime}
              closedMessage={closedMessage}
              setClosedMessage={setClosedMessage}
              weeklyHolidays={weeklyHolidays}
              setWeeklyHolidays={setWeeklyHolidays}
              specialHolidays={specialHolidays}
              setSpecialHolidays={setSpecialHolidays}
              tableCount={tableCount}
              setTableCount={setTableCount}
              adminPin={adminPin}
              setAdminPin={setAdminPin}
            />
          )}

          {activeTab === 'team' && (
            <ShiftTeamSettingsTab
              cashiers={cashiers}
              setCashiers={setCashiers}
              managers={managers}
              setManagers={setManagers}
              activeCashier={activeCashier}
              setActiveCashier={setActiveCashier}
              activeManager={activeManager}
              setActiveManager={setActiveManager}
            />
          )}

          {activeTab === 'vouchers' && (
            <VouchersSettingsTab
              vouchers={vouchers}
              setVouchers={setVouchers}
            />
          )}
        </div>

        {/* Footer Tombol Simpan */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={isSaving}
            onClick={handleResetDefault}
            className="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200/80 disabled:opacity-60 text-slate-700 text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Bawaan</span>
          </button>

          <button
            type="submit"
            disabled={isSaving}
            className="ml-auto px-6 py-2.5 rounded-full bg-[#1E8E3E] hover:bg-[#167330] disabled:opacity-70 text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 active:scale-95 transition shadow-2xs cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Pengaturan</span>
          </button>
        </div>
      </form>
    </div>
  );
}