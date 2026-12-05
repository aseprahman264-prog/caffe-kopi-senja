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
    <div className="space-y-3.5 sm:space-y-5 pb-10">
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
      <div className="no-print bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-3.5 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <QrCode className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="font-extrabold text-slate-900 text-sm sm:text-lg leading-tight">
              Monitor Kursi & QR Meja
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> {emptyCount} Kosong
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-extrabold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                <UserCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> {occupiedCount} Terisi
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          <div className="flex items-center justify-between sm:justify-start gap-1.5 bg-slate-50 border border-slate-200 rounded-xl sm:rounded-2xl px-2.5 sm:px-3.5 py-2">
            <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-slate-600">
              <Armchair className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
              <span>Meja:</span>
            </span>
            <input
              type="number"
              min={1}
              max={100}
              value={tableCount}
              onChange={(e) => setTableCount(Number(e.target.value) || 1)}
              className="w-12 sm:w-14 bg-white border border-slate-200 rounded-lg px-1.5 py-0.5 sm:py-1 text-xs font-extrabold text-center text-slate-900 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 active:scale-95 transition shadow-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Cetak QR</span>
          </button>
        </div>
      </div>

      {/* Grid Kartu Meja */}
      <div
        id="printable-qr-grid"
        className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4"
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
              className={`bg-white rounded-2xl sm:rounded-3xl border p-2.5 sm:p-4 flex flex-col justify-between gap-2.5 sm:gap-3.5 shadow-2xs break-inside-avoid transition ${
                occupied
                  ? 'border-rose-300 bg-rose-50/15'
                  : 'border-slate-200/90 hover:border-emerald-300'
              }`}
            >
              {/* Baris Atas: Nomor Meja + Status Badge */}
              <div className="flex items-start justify-between gap-1.5">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                  <div
                    className={`w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center font-extrabold text-[11px] sm:text-xs shrink-0 ${
                      occupied
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {tableNum}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-slate-900 text-xs sm:text-sm leading-tight truncate">
                      Meja {tableNum}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 truncate">
                      {occupied ? guestDisplayName : 'Tersedia'}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-extrabold border shrink-0 ${
                    occupied
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      occupied ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'
                    }`}
                  />
                  {occupied ? 'Terisi' : 'Kosong'}
                </span>
              </div>

              {/* Tengah: QR Code */}
              <div className="flex flex-col items-center justify-center py-1">
                <div className="relative p-2 sm:p-2.5 rounded-xl sm:rounded-2xl bg-white border border-slate-200/90 shadow-2xs">
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 border-t-2 border-l-2 border-emerald-600 rounded-tl-md absolute -top-0.5 -left-0.5 sm:-top-1 sm:-left-1" />
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 border-t-2 border-r-2 border-emerald-600 rounded-tr-md absolute -top-0.5 -right-0.5 sm:-top-1 sm:-right-1" />
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 border-b-2 border-l-2 border-emerald-600 rounded-bl-md absolute -bottom-0.5 -left-0.5 sm:-bottom-1 sm:-left-1" />
                  <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 border-b-2 border-r-2 border-emerald-600 rounded-br-md absolute -bottom-0.5 -right-0.5 sm:-bottom-1 sm:-right-1" />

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
              <div className="no-print space-y-1.5 sm:space-y-2">
                <button
                  type="button"
                  onClick={() => setTableOccupied(tableNum, !occupied)}
                  className={`w-full py-1.5 sm:py-2 px-2 sm:px-3 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-extrabold border transition active:scale-95 cursor-pointer truncate ${
                    occupied
                      ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-600'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {occupied ? 'Kosongkan Meja' : 'Set Meja Terisi'}
                </button>

                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownloadQr(tableNum)}
                    className="py-1.5 sm:py-2 px-1.5 sm:px-2.5 rounded-lg sm:rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] sm:text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition cursor-pointer"
                  >
                    <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600 shrink-0" />
                    <span>PNG HD</span>
                  </button>
                  <a
                    href={scanUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="py-1.5 sm:py-2 px-1.5 sm:px-2.5 rounded-lg sm:rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] sm:text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition"
                  >
                    <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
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