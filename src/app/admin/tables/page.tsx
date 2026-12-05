'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useCafe } from '@/context/CafeContext';
import BrandedQrCode, { BrandedQrRef } from '@/components/admin/BrandedQrCode';
import {
  QrCode,
  Printer,
  Download,
  Armchair,
  ExternalLink,
  CheckCircle2,
  UserCheck,
  User,
  LogOut,
} from 'lucide-react';

export default function AdminTablesQrPage() {
  const { settings, orders, setTableOccupied } = useCafe();
  const [tableCount, setTableCount] = useState<number>(settings.tableCount || 15);
  const [baseUrl, setBaseUrl] = useState<string>('');
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const qrRefs = useRef<Record<string, BrandedQrRef | null>>({});

  useEffect(() => {
    const syncState = async () => {
      await Promise.resolve();
      if (typeof window !== 'undefined') {
        setBaseUrl(window.location.origin);
        setIsMobile(window.innerWidth < 640);
      }
      setTableCount(settings.tableCount || 15);
    };
    syncState();

    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [settings.tableCount]);

  const tables = Array.from({ length: Math.max(1, Math.min(100, tableCount)) }, (_, idx) =>
    String(idx + 1).padStart(2, '0')
  );

  // Nama tamu terbaru di tiap meja dari riwayat pesanan
  const latestGuestByTable = useMemo(() => {
    const map: Record<string, { name: string; hasActiveOrder: boolean }> = {};
    orders.forEach((o) => {
      const key = o.tableNumber.padStart(2, '0');
      if (!map[key]) {
        map[key] = {
          name: o.customerName,
          hasActiveOrder: o.status !== 'completed',
        };
      } else if (o.status !== 'completed') {
        map[key] = {
          name: o.customerName,
          hasActiveOrder: true,
        };
      }
    });
    return map;
  }, [orders]);

  const occupiedList = settings.occupiedTables || [];
  const activeGuestsMap = settings.tableGuests || {};

  const isTableOccupied = (tableNum: string) => {
    return (
      occupiedList.includes(tableNum) ||
      Boolean(latestGuestByTable[tableNum]?.hasActiveOrder)
    );
  };

  const occupiedCount = tables.filter((t) => isTableOccupied(t)).length;
  const emptyCount = tables.length - occupiedCount;

  const getTableScanUrl = (tableNum: string) => {
    const origin = baseUrl || 'https://caffe-kopi-senja.vercel.app';
    return `${origin}/?table=${tableNum}`;
  };

  const handleDownloadQr = async (tableNum: string) => {
    const ref = qrRefs.current[tableNum];
    if (ref) {
      const safeCafeName = settings.cafeName.replace(/[^a-zA-Z0-9]+/g, '-');
      await ref.downloadCardPng({
        filename: `Kartu-QR-Meja-${tableNum}-${safeCafeName}`,
        cafeName: settings.cafeName,
        tagline: settings.tagline,
        tableNum,
        wifiPassword: settings.wifiPassword,
        logoUrl: settings.logoUrl,
      });
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5 pb-10">
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-qr-grid,
          #printable-qr-grid * {
            visibility: visible;
          }
          #printable-qr-grid {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            display: grid !important;
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            gap: 14px !important;
            padding: 12px !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Header Kontrol & Ringkasan Status Meja */}
      <div className="no-print bg-white/95 rounded-3xl border border-slate-200/85 p-3.5 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-teal-50 border border-teal-200/80 text-teal-600 flex items-center justify-center shrink-0">
            <QrCode className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-slate-900 text-sm sm:text-base leading-tight">
              Monitor Kursi & QR Meja
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                <span>{emptyCount} Kosong</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-white bg-rose-600 px-2.5 py-0.5 rounded-full shadow-2xs">
                <UserCheck className="w-3 h-3 text-white shrink-0" />
                <span>{occupiedCount} Terisi</span>
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          <div className="flex items-center justify-between sm:justify-start gap-2 bg-slate-50/90 border border-slate-200/90 rounded-full px-3.5 py-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <Armchair className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Jumlah Meja:</span>
            </span>
            <input
              type="number"
              min={1}
              max={100}
              value={tableCount}
              onChange={(e) => setTableCount(Number(e.target.value) || 1)}
              className="w-12 bg-white border border-slate-200 rounded-full px-2 py-0.5 text-xs font-semibold text-center text-slate-900 focus:outline-none focus:border-[#1E8E3E]"
            />
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-full bg-[#1E8E3E] hover:bg-[#167330] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 active:scale-95 transition shadow-2xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 shrink-0" />
            <span>Cetak Semua QR</span>
          </button>
        </div>
      </div>

      {/* Grid Kartu Meja */}
      <div
        id="printable-qr-grid"
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
      >
        {tables.map((tableNum) => {
          const scanUrl = getTableScanUrl(tableNum);
          const guestInfo = latestGuestByTable[tableNum];
          const occupied = isTableOccupied(tableNum);
          const guestDisplayName =
            activeGuestsMap[tableNum] || guestInfo?.name || 'Tamu Duduk';

          return (
            <div
              key={tableNum}
              className={`bg-white rounded-3xl border p-3 sm:p-4 flex flex-col justify-between gap-3 sm:gap-3.5 shadow-2xs break-inside-avoid transition-all ${
                occupied
                  ? 'border-rose-200/90 hover:shadow-md'
                  : 'border-slate-200/85 hover:border-emerald-200 hover:shadow-md'
              }`}
            >
              {/* Baris Atas: Nomor Meja + Status Badge */}
              <div className="flex items-start justify-between gap-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl border flex flex-col items-center justify-center shrink-0 ${
                      occupied
                        ? 'bg-rose-600 border-rose-600 text-white shadow-2xs'
                        : 'bg-emerald-50 border-emerald-200/80 text-emerald-700'
                    }`}
                  >
                    <Armchair
                      className={`w-3.5 h-3.5 ${
                        occupied ? 'text-white/95' : 'text-emerald-600'
                      }`}
                    />
                    <span className="text-[10px] font-semibold leading-none mt-0.5">
                      #{tableNum}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 text-xs sm:text-sm leading-tight truncate">
                      Meja {tableNum}
                    </h3>
                    {occupied ? (
                      <p className="text-[11px] font-medium text-rose-700 flex items-center gap-1 truncate mt-0.5">
                        <User className="w-3 h-3 text-rose-500 shrink-0" />
                        <span className="truncate">{guestDisplayName}</span>
                      </p>
                    ) : (
                      <p className="text-[11px] font-normal text-emerald-700/80 flex items-center gap-1 truncate mt-0.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                        <span className="truncate">Ready</span>
                      </p>
                    )}
                  </div>
                </div>

                {occupied ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-600 text-white shadow-2xs shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    Terisi
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Kosong
                  </span>
                )}
              </div>

              {/* Tengah: QR Code */}
              <div className="flex flex-col items-center justify-center py-1">
                <div className="relative p-2.5 sm:p-3 rounded-2xl bg-[#F9FBF9] border border-slate-200/80 shadow-2xs">
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 border-t-2 border-l-2 border-[#0D6E33] rounded-tl-md absolute -top-0.5 -left-0.5 sm:-top-1 sm:-left-1" />
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 border-t-2 border-r-2 border-[#0D6E33] rounded-tr-md absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1" />
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 border-b-2 border-l-2 border-[#0D6E33] rounded-bl-md absolute -bottom-0.5 -left-0.5 sm:-bottom-1 sm:-left-1" />
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 border-b-2 border-r-2 border-[#0D6E33] rounded-br-md absolute -bottom-0.5 -right-0.5 sm:-bottom-1 sm:-right-1" />

                  <BrandedQrCode
                    ref={(el) => {
                      qrRefs.current[tableNum] = el;
                    }}
                    url={scanUrl}
                    logoUrl={settings.logoUrl}
                    size={isMobile ? 105 : 145}
                  />
                </div>
              </div>

              {/* Tombol Kontrol Kursi + Download PNG HD */}
              <div className="no-print space-y-2">
                <button
                  type="button"
                  onClick={() => setTableOccupied(tableNum, !occupied)}
                  className={`w-full py-2 px-3 rounded-full text-xs font-medium border inline-flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer truncate ${
                    occupied
                      ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-600 shadow-2xs'
                      : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700 border-slate-200/70'
                  }`}
                >
                  {occupied ? (
                    <>
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                      <span>Kosongkan Meja</span>
                    </>
                  ) : (
                    <>
                      <Armchair className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>Set Meja Terisi</span>
                    </>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadQr(tableNum)}
                    className="py-1.5 px-2 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[11px] font-medium inline-flex items-center justify-center gap-1 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>PNG HD</span>
                  </button>
                  <a
                    href={scanUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="py-1.5 px-2 rounded-full bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200/70 text-[11px] font-medium inline-flex items-center justify-center gap-1 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span>Tes Link</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}