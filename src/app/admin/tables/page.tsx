'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useCafe } from '@/context/CafeContext';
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
} from 'lucide-react';

export default function AdminTablesQrPage() {
  const { settings, orders, updateSettings } = useCafe();
  const [tableCount, setTableCount] = useState<number>(settings.tableCount || 15);
  const [baseUrl, setBaseUrl] = useState<string>('');
  const [manualOccupied, setManualOccupied] = useState<string[]>([]);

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

  // Gabungkan status meja dari pesanan aktif + override manual kasir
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

  const getQrImageUrl = (tableNum: string) => {
    const target = encodeURIComponent(getTableScanUrl(tableNum));
    return `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=10&data=${target}`;
  };

  const handleDownloadQr = async (tableNum: string) => {
    try {
      const response = await fetch(getQrImageUrl(tableNum));
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `QR-Meja-${tableNum}-${settings.cafeName.replace(/\s+/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      window.open(getQrImageUrl(tableNum), '_blank');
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

      {/* Header Kontrol, Ringkasan Meja Kosong/Terisi & Tombol Cetak */}
      <div className="no-print bg-white rounded-3xl border border-slate-200/80 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900 text-base sm:text-lg">
              Monitor Status & QR Code Meja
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

      {/* Grid Kartu QR & Status Meja */}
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
              className={`bg-white rounded-3xl border-2 p-5 flex flex-col items-center text-center justify-between space-y-3 shadow-2xs break-inside-avoid transition ${
                isOccupied ? 'border-rose-300' : 'border-slate-200'
              }`}
            >
              {/* Status Meja di Bagian Atas (Sembunyi saat print A4) */}
              <div className="no-print w-full flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                    isOccupied
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isOccupied ? 'bg-rose-600 animate-pulse' : 'bg-emerald-600'
                    }`}
                  />
                  {activeOrderCustomer
                    ? `Terisi (${activeOrderCustomer})`
                    : isManualOccupied
                    ? 'Terisi (Manual)'
                    : 'Meja Kosong'}
                </span>

                {!activeOrderCustomer && (
                  <button
                    type="button"
                    onClick={() => toggleManualOccupied(tableNum)}
                    className={`text-[10px] font-extrabold px-2 py-1 rounded-lg border transition cursor-pointer ${
                      isManualOccupied
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200'
                    }`}
                  >
                    {isManualOccupied ? 'Kosongkan' : 'Set Terisi'}
                  </button>
                )}
              </div>

              {/* Identitas Kafe di Kartu Meja */}
              <div className="space-y-1 w-full">
                <div className="flex items-center justify-center gap-1.5">
                  {settings.logoUrl ? (
                    <img
                      src={settings.logoUrl}
                      alt={settings.cafeName}
                      className="w-6 h-6 rounded-lg object-cover border border-slate-200"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <Coffee className="w-3.5 h-3.5" />
                    </div>
                  )}
                  <span className="text-xs font-extrabold text-slate-800 truncate max-w-[160px]">
                    {settings.cafeName}
                  </span>
                </div>

                <div className="inline-block px-3.5 py-1 rounded-full bg-slate-900 text-white text-xs font-extrabold tracking-wide">
                  MEJA {tableNum}
                </div>
              </div>

              {/* Gambar QR Code */}
              <div className="p-2.5 rounded-2xl bg-white border border-slate-200 shadow-2xs">
                <img
                  src={getQrImageUrl(tableNum)}
                  alt={`QR Code Meja ${tableNum}`}
                  className="w-36 h-36 object-contain"
                />
              </div>

              {/* Instruksi & Info WiFi */}
              <div className="space-y-1 w-full">
                <p className="text-xs font-extrabold text-slate-900">
                  Scan QR untuk Pesan & Bayar
                </p>
                <p className="text-[11px] text-slate-500 inline-flex items-center justify-center gap-1">
                  <Wifi className="w-3 h-3 text-sky-500" /> WiFi:{' '}
                  <strong className="text-slate-700">{settings.wifiPassword}</strong>
                </p>
              </div>

              {/* Tombol Download & Tes Link */}
              <div className="no-print pt-2 border-t border-slate-100 w-full grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadQr(tableNum)}
                  className="py-2 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> PNG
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