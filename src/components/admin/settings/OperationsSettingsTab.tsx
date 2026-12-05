'use client';

import React, { useState } from 'react';
import { StoreOperatingMode, SpecialHoliday } from '@/context/CafeContext';
import { DAY_NAMES_ID } from '@/context/cafe/cafeHelpers';
import {
  Clock,
  Power,
  CalendarOff,
  CalendarPlus,
  CalendarClock,
  DoorOpen,
  DoorClosed,
  Trash2,
  Hash,
  KeyRound,
  MessageSquareWarning,
  CheckCircle2,
} from 'lucide-react';

interface OperationsSettingsTabProps {
  storeMode: StoreOperatingMode;
  setStoreMode: React.Dispatch<React.SetStateAction<StoreOperatingMode>>;
  openTime: string;
  setOpenTime: React.Dispatch<React.SetStateAction<string>>;
  closeTime: string;
  setCloseTime: React.Dispatch<React.SetStateAction<string>>;
  closedMessage: string;
  setClosedMessage: React.Dispatch<React.SetStateAction<string>>;
  weeklyHolidays: number[];
  setWeeklyHolidays: React.Dispatch<React.SetStateAction<number[]>>;
  specialHolidays: SpecialHoliday[];
  setSpecialHolidays: React.Dispatch<React.SetStateAction<SpecialHoliday[]>>;
  tableCount: string;
  setTableCount: React.Dispatch<React.SetStateAction<string>>;
  adminPin: string;
  setAdminPin: React.Dispatch<React.SetStateAction<string>>;
}

export default function OperationsSettingsTab({
  storeMode,
  setStoreMode,
  openTime,
  setOpenTime,
  closeTime,
  setCloseTime,
  closedMessage,
  setClosedMessage,
  weeklyHolidays,
  setWeeklyHolidays,
  specialHolidays,
  setSpecialHolidays,
  tableCount,
  setTableCount,
  adminPin,
  setAdminPin,
}: OperationsSettingsTabProps) {
  const [newHolidayDate, setNewHolidayDate] = useState('');
  const [newHolidayReason, setNewHolidayReason] = useState('');

  const toggleWeeklyHoliday = (dayIndex: number) => {
    setWeeklyHolidays((prev) =>
      prev.includes(dayIndex) ? prev.filter((d) => d !== dayIndex) : [...prev, dayIndex].sort()
    );
  };

  const handleAddSpecialHoliday = () => {
    if (!newHolidayDate) return;
    const entry: SpecialHoliday = {
      date: newHolidayDate,
      reason: newHolidayReason.trim() || 'Libur Khusus',
    };
    setSpecialHolidays((prev) =>
      [...prev.filter((h) => h.date !== newHolidayDate), entry].sort((a, b) =>
        a.date.localeCompare(b.date)
      )
    );
    setNewHolidayDate('');
    setNewHolidayReason('');
  };

  const removeSpecialHoliday = (dateStr: string) => {
    setSpecialHolidays((prev) => prev.filter((h) => h.date !== dateStr));
  };

  const modeOptions: Array<{
    value: StoreOperatingMode;
    title: string;
    desc: string;
    icon: React.ReactNode;
    iconBgActive: string;
    iconBgIdle: string;
    activeClass: string;
  }> = [
    {
      value: 'auto',
      title: 'Otomatis (Jadwal & Libur)',
      desc: 'Buka/tutup otomatis sesuai jam operasional & kalender hari libur',
      icon: <CalendarClock className="w-4 h-4" />,
      iconBgActive: 'bg-emerald-600 text-white',
      iconBgIdle: 'bg-emerald-50 text-emerald-600',
      activeClass: 'border-emerald-500 bg-emerald-50/70 text-emerald-900',
    },
    {
      value: 'open',
      title: 'Paksa Buka Sekarang',
      desc: 'Tetap terima pesanan meskipun di luar jam buka atau hari libur',
      icon: <DoorOpen className="w-4 h-4" />,
      iconBgActive: 'bg-sky-600 text-white',
      iconBgIdle: 'bg-sky-50 text-sky-600',
      activeClass: 'border-sky-500 bg-sky-50/70 text-sky-900',
    },
    {
      value: 'closed',
      title: 'Tutup / Libur Sekarang',
      desc: 'Tutup pemesanan online sementara kapan saja sesuai kebutuhan admin',
      icon: <DoorClosed className="w-4 h-4" />,
      iconBgActive: 'bg-rose-600 text-white',
      iconBgIdle: 'bg-rose-50 text-rose-600',
      activeClass: 'border-rose-500 bg-rose-50/70 text-rose-900',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Status Operasional Kafe */}
      <div className="space-y-2.5">
        <label className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
          <Power className="w-4 h-4 text-emerald-600" /> Kontrol Status Operasional Toko
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {modeOptions.map((opt) => {
            const selected = storeMode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStoreMode(opt.value)}
                className={`p-3.5 rounded-2xl border text-left transition cursor-pointer space-y-2.5 ${
                  selected
                    ? `${opt.activeClass} shadow-2xs`
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition ${
                      selected ? opt.iconBgActive : opt.iconBgIdle
                    }`}
                  >
                    {opt.icon}
                  </span>
                  {selected && <CheckCircle2 className="w-4 h-4 shrink-0 opacity-80" />}
                </div>
                <div>
                  <p className="text-xs font-extrabold">{opt.title}</p>
                  <p className="text-[11px] opacity-80 mt-1 leading-relaxed">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Jam Buka & Jam Tutup */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
            <Clock className="w-3.5 h-3.5 text-emerald-600" /> Jam Buka Harian (WIB)
          </label>
          <input
            type="time"
            value={openTime}
            onChange={(e) => setOpenTime(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white text-sm font-bold text-slate-900"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
            <Clock className="w-3.5 h-3.5 text-rose-600" /> Jam Tutup Harian (WIB)
          </label>
          <input
            type="time"
            value={closeTime}
            onChange={(e) => setCloseTime(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white text-sm font-bold text-slate-900"
          />
        </div>
      </div>

      {/* Hari Libur Rutin Mingguan */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
        <div>
          <h4 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
            <CalendarOff className="w-4 h-4 text-rose-600" /> Hari Libur Rutin Mingguan
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Klik nama hari di bawah jika kafe rutin tutup pada hari tersebut setiap minggunya.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {DAY_NAMES_ID.map((dayName, idx) => {
            const isHoliday = weeklyHolidays.includes(idx);
            return (
              <button
                key={dayName}
                type="button"
                onClick={() => toggleWeeklyHoliday(idx)}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                  isHoliday
                    ? 'bg-rose-600 border-rose-600 text-white shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-rose-300'
                }`}
              >
                {dayName} {isHoliday ? '(Libur)' : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tanggal Libur Khusus / Cuti Tertentu */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3.5">
        <div>
          <h4 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
            <CalendarPlus className="w-4 h-4 text-amber-600" /> Tanggal Libur Khusus / Hari Tertentu
          </h4>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Jadwalkan tanggal tertentu kafe tutup (misal hari besar, renovasi, atau acara khusus).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="date"
            value={newHolidayDate}
            onChange={(e) => setNewHolidayDate(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800"
          />
          <input
            type="text"
            value={newHolidayReason}
            onChange={(e) => setNewHolidayReason(e.target.value)}
            placeholder="Keterangan libur (misal: Libur Hari Raya / Renovasi)"
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs"
          />
          <button
            type="button"
            disabled={!newHolidayDate}
            onClick={handleAddSpecialHoliday}
            className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white text-xs font-extrabold transition cursor-pointer shrink-0"
          >
            + Tambah Tanggal Libur
          </button>
        </div>

        {specialHolidays.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {specialHolidays.map((item) => (
              <div
                key={item.date}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-rose-200/80 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-rose-700">
                    {new Date(`${item.date}T00:00:00`).toLocaleDateString('id-ID', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                  <p className="text-[11px] text-slate-600 truncate">{item.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeSpecialHoliday(item.date)}
                  title="Hapus Tanggal Libur"
                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pesan Saat Toko Tutup / Libur */}
      <div>
        <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
          <MessageSquareWarning className="w-3.5 h-3.5 text-amber-600" /> Pesan Pemberitahuan Saat
          Toko Tutup / Libur
        </label>
        <textarea
          rows={2}
          value={closedMessage}
          onChange={(e) => setClosedMessage(e.target.value)}
          placeholder="Pesan yang muncul di layar pelanggan saat kafe libur atau di luar jam buka..."
          className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white text-xs text-slate-800"
        />
      </div>

      {/* Jumlah Meja & PIN Admin */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
        <div>
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
            <Hash className="w-3.5 h-3.5 text-sky-600" /> Total Jumlah Meja (1 – 100)
          </label>
          <input
            type="number"
            min={1}
            max={100}
            value={tableCount}
            onChange={(e) => setTableCount(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white text-sm font-bold text-slate-900"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
            <KeyRound className="w-3.5 h-3.5 text-violet-600" /> PIN Akses Kasir / Admin
          </label>
          <input
            type="text"
            maxLength={8}
            value={adminPin}
            onChange={(e) => setAdminPin(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white text-sm font-bold text-slate-900 tracking-widest"
          />
        </div>
      </div>
    </div>
  );
}