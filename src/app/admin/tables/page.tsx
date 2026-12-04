'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useCafe } from '@/context/CafeContext';
import BrandedQrCode, { BrandedQrRef } from '@/components/admin/BrandedQrCode';
import {
  QrCode,
  Printer,
  Download,
  Armchair,
  Wifi,
  Coffee,
  ExternalLink,
  CheckCircle2,
  UserCheck,
  Sparkles,
  ScanLine,
} from 'lucide-react';

export default function AdminTablesQrPage() {
  const { settings, orders, updateSettings } = useCafe();
  const [tableCount, setTableCount] = useState<number>(settings.tableCount || 15);
  const [baseUrl, setBaseUrl] = useState<string>('');
  const [manualOccupied, setManualOccupied] = useState<string[]>([]);
  const qrRefs = useRef<Record<string, BrandedQrRef | null>>({});

  useEffect(() => {
    const syncState = async () => {
      await Promise.resolve();
      if (typeof window !== 'undefined') {
        setBaseUrl(window.location.origin);
      }
      setTableCount(settings.tableCount || 15);
      const savedManual =
        (settings as unknown as { occupiedTables?: string[] }).occupiedTables || [];
      setManualOccupied(savedManual);
    };
    syncState();
  }, [settings]);

  const tables = Array.from({ length: Math.max(1, Math.min(100, tableCount)) }, (_, idx) =>
    String(idx + 1).padStart(2, '0')
  );

  const activeOrderTables = useMemo(() => {
    const map: Record<string, string> = {};
    orders.forEach((o) => {
      if (o.status !== 'completed') {
        map[o.tableNumber.padStart(2, '0')] = o.customerName;
      }
    });
    return map;
  }, [orders]);

  const toggleManualOccupied = async (tableNum: string) => {
    const exists = manualOccupied.includes(tableNum);
    const updated = exists
      ? manualOccupied.filter((t) => t !== tableNum)
      : [...manualOccupied, tableNum];

    setManualOccupied(updated);
    await updateSettings({
      ...settings,
      occupiedTables: updated,
    } as typeof settings);
  };

  const occupiedCount = tables.filter(
    (t) => Boolean(activeOrderTables[t]) || manualOccupied.includes(t)
  ).length;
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
        tableNum,
        wifiPassword: settings.wifiPassword,
        logoUrl: settings.logoUrl,
      });
    }
  };

  return (
    <div className="space-y-5">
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
      <div className="no-print bg-white rounded-3xl border border-slate-200/80 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900 text-base sm:text-lg">
              Monitor Status & Branded QR Meja
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> {emptyCount} Meja Kosong
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full">
                <UserCheck className="w-3.5 h-3.5" /> {occupiedCount} Meja Terisi
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2">
            <Armchair className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-bold text-slate-600">Jumlah Meja:</span>
            <input
              type="number"
              min={1}
              max={100}
              value={tableCount}
              onChange={(e) => setTableCount(Number(e.target.value) || 1)}
              className="w-14 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-extrabold text-center text-slate-900 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 active:scale-95 transition shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Semua QR (A4)</span>
          </button>
        </div>
      </div>

      {/* Grid Kartu QR Meja Premium */}
      <div
        id="printable-qr-grid"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
      >
        {tables.map((tableNum) => {
          const scanUrl = getTableScanUrl(tableNum);
          const activeOrderCustomer = activeOrderTables[tableNum];
          const isManualOccupied = manualOccupied.includes(tableNum);
          const isOccupied = Boolean(activeOrderCustomer) || isManualOccupied;

          return (
            <div
              key={tableNum}
              className={`relative overflow-hidden bg-white rounded-3xl border-2 flex flex-col justify-between shadow-2xs break-inside-avoid transition ${
                isOccupied ? 'border-rose-300' : 'border-slate-200/90 hover:border-emerald-300'
              }`}
            >
              {/* Dekorasi Header Card */}
              <div className="bg-slate-900 text-white px-4 pt-3.5 pb-4 text-center relative overflow-hidden">
                <div className="absolute -right-4 -top-4 w-16 h-16 rounded-full bg-emerald-500/20 pointer-events-none" />
                <div className="absolute -left-4 -bottom-4 w-14 h-14 rounded-full bg-amber-400/15 pointer-events-none" />

                {/* Status Bar Admin (Tidak ikut tercetak) */}
                <div className="no-print flex items-center justify-between mb-2.5 pb-2 border-b border-white/10">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isOccupied
                        ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                        : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isOccupied ? 'bg-rose-400 animate-pulse' : 'bg-emerald-400'
                      }`}
                    />
                    {activeOrderCustomer
                      ? `Terisi (${activeOrderCustomer})`
                      : isManualOccupied
                      ? 'Terisi (Manual)'
                      : 'Kosong'}
                  </span>

                  {!activeOrderCustomer && (
                    <button
                      type="button"
                      onClick={() => toggleManualOccupied(tableNum)}
                      className="text-[10px] font-extrabold px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
                    >
                      {isManualOccupied ? 'Kosongkan' : 'Set Terisi'}
                    </button>
                  )}
                </div>

                {/* Nama & Logo Kafe */}
                <div className="flex items-center justify-center gap-2">
                  {settings.logoUrl ? (
                    <img
                      src={settings.logoUrl}
                      alt={settings.cafeName}
                      className="w-6 h-6 rounded-lg object-cover border border-white/20 shrink-0"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/25 text-emerald-300 flex items-center justify-center shrink-0">
                      <Coffee className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <span className="text-xs font-extrabold tracking-tight truncate max-w-[165px]">
                    {settings.cafeName}
                  </span>
                  <Sparkles className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                </div>

                {/* Pill Nomor Meja */}
                <div className="mt-2 inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-emerald-500 text-white text-xs font-extrabold tracking-widest uppercase shadow-xs">
                  <Armchair className="w-3.5 h-3.5" />
                  <span>MEJA {tableNum}</span>
                </div>
              </div>

              {/* Area Tengah: Frame Viewfinder + Styled QR Code dengan Logo */}
              <div className="p-4 flex flex-col items-center text-center space-y-3">
                <div className="relative p-3 rounded-2xl bg-white border border-slate-200 shadow-xs">
                  {/* Aksen Sudut Viewfinder Emerald */}
                  <span className="w-3.5 h-3.5 border-t-2 border-l-2 border-emerald-500 rounded-tl-md absolute -top-1 -left-1" />
                  <span className="w-3.5 h-3.5 border-t-2 border-r-2 border-emerald-500 rounded-tr-md absolute -top-1 -right-1" />
                  <span className="w-3.5 h-3.5 border-b-2 border-l-2 border-emerald-500 rounded-bl-md absolute -bottom-1 -left-1" />
                  <span className="w-3.5 h-3.5 border-b-2 border-r-2 border-emerald-500 rounded-br-md absolute -bottom-1 -right-1" />

                  <BrandedQrCode
                    ref={(el) => {
                      qrRefs.current[tableNum] = el;
                    }}
                    url={scanUrl}
                    logoUrl={settings.logoUrl}
                    size={160}
                  />
                </div>

                {/* Ajakan Scan & Info WiFi */}
                <div className="space-y-1.5 w-full">
                  <div className="inline-flex items-center justify-center gap-1.5 text-xs font-extrabold text-slate-900">
                    <ScanLine className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Scan untuk Pesan & Bayar</span>
                  </div>

                  <div className="mx-auto w-fit px-3 py-1 rounded-xl bg-sky-50 border border-sky-100 text-[11px] text-slate-600 flex items-center justify-center gap-1.5">
                    <Wifi className="w-3 h-3 text-sky-500 shrink-0" />
                    <span>
                      WiFi: <strong className="font-mono text-slate-800">{settings.wifiPassword}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer Tombol Download HD PNG & Tes Link (Tidak ikut tercetak) */}
              <div className="no-print px-4 pb-4 pt-1 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadQr(tableNum)}
                  className="py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" /> PNG HD
                </button>
                <a
                  href={scanUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2 px-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Tes Link
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}