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
  Plus,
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
      iconBgActive: 'bg-[#1E8E3E] text-white',
      iconBgIdle: 'bg-emerald-50 border border-emerald-200/80 text-[#0D6E33]',
      activeClass: 'border-[#1E8E3E] bg-emerald-50/70 text-emerald-950',
    },
    {
      value: 'open',
      title: 'Paksa Buka Sekarang',
      desc: 'Tetap terima pesanan meskipun di luar jam buka atau hari libur',
      icon: <DoorOpen className="w-4 h-4" />,
      iconBgActive: 'bg-sky-600 text-white',
      iconBgIdle: 'bg-sky-50 border border-sky-200/80 text-sky-600',
      activeClass: 'border-sky-500 bg-sky-50/70 text-sky-950',
    },
    {
      value: 'closed',
      title: 'Tutup / Libur Sekarang',
      desc: 'Tutup pemesanan online sementara kapan saja sesuai kebutuhan admin',
      icon: <DoorClosed className="w-4 h-4" />,
      iconBgActive: 'bg-rose-600 text-white',
      iconBgIdle: 'bg-rose-50 border border-rose-200/80 text-rose-600',
      activeClass: 'border-rose-500 bg-rose-50/70 text-rose-950',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Status Operasional Kafe */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
          <Power className="w-4 h-4 text-[#0D6E33]" />
          <span>Kontrol Status Operasional Toko</span>
        </label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {modeOptions.map((opt) => {
            const selected = storeMode === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStoreMode(opt.value)}
                className={`p-4 rounded-3xl border text-left transition cursor-pointer space-y-2.5 ${
                  selected
                    ? `${opt.activeClass} shadow-2xs`
                    : 'border-slate-200/90 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 transition ${
                      selected ? opt.iconBgActive : opt.iconBgIdle
                    }`}
                  >
                    {opt.icon}
                  </span>
                  {selected && <CheckCircle2 className="w-4 h-4 shrink-0 opacity-85" />}
                </div>
                <div>
                  <p className="text-xs font-semibold">{opt.title}</p>
                  <p className="text-[11px] font-normal opacity-80 mt-1 leading-relaxed">
                    {opt.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Jam Buka & Jam Tutup */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5 mb-1.5">
            <Clock className="w-3.5 h-3.5 text-[#0D6E33]" />
            <span>Jam Buka Harian (WIB)</span>
          </label>
          <input
            type="time"
            value={openTime}
            onChange={(e) => setOpenTime(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1E8E3E] focus:outline-none text-sm font-medium text-slate-900 transition"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5 mb-1.5">
            <Clock className="w-3.5 h-3.5 text-rose-600" />
            <span>Jam Tutup Harian (WIB)</span>
          </label>
          <input
            type="time"
            value={closeTime}
            onChange={(e) => setCloseTime(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1E8E3E] focus:outline-none text-sm font-medium text-slate-900 transition"
          />
        </div>
      </div>

      {/* Hari Libur Rutin Mingguan */}
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-50/90 border border-slate-200/80 space-y-3">
        <div>
          <h4 className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <CalendarOff className="w-4 h-4 text-rose-600" />
            <span>Hari Libur Rutin Mingguan</span>
          </h4>
          <p className="text-[11px] font-normal text-slate-500 mt-0.5">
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
                className={`px-4 py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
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
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-50/90 border border-slate-200/80 space-y-3.5">
        <div>
          <h4 className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <CalendarPlus className="w-4 h-4 text-amber-600" />
            <span>Tanggal Libur Khusus / Hari Tertentu</span>
          </h4>
          <p className="text-[11px] font-normal text-slate-500 mt-0.5">
            Jadwalkan tanggal tertentu kafe tutup (misal hari besar, renovasi, atau acara khusus).
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="date"
            value={newHolidayDate}
            onChange={(e) => setNewHolidayDate(e.target.value)}
            className="px-4 py-2 rounded-full border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1E8E3E]"
          />
          <input
            type="text"
            value={newHolidayReason}
            onChange={(e) => setNewHolidayReason(e.target.value)}
            placeholder="Keterangan libur (misal: Libur Hari Raya / Renovasi)"
            className="flex-1 px-4 py-2 rounded-full border border-slate-200 bg-white text-xs font-normal text-slate-800 focus:outline-none focus:border-[#1E8E3E]"
          />
          <button
            type="button"
            disabled={!newHolidayDate}
            onClick={handleAddSpecialHoliday}
            className="px-4 py-2 rounded-full bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-white text-xs font-medium inline-flex items-center justify-center gap-1 transition cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Tanggal Libur</span>
          </button>
        </div>

        {specialHolidays.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            {specialHolidays.map((item) => (
              <div
                key={item.date}
                className="px-4 py-2.5 rounded-2xl bg-white border border-rose-200/80 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-rose-700">
                    {new Date(`${item.date}T00:00:00`).toLocaleDateString('id-ID', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                  <p className="text-[11px] font-normal text-slate-600 truncate">{item.reason}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeSpecialHoliday(item.date)}
                  title="Hapus Tanggal Libur"
                  className="p-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer shrink-0 transition"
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
        <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5 mb-1.5">
          <MessageSquareWarning className="w-3.5 h-3.5 text-amber-600" />
          <span>Pesan Pemberitahuan Saat Toko Tutup / Libur</span>
        </label>
        <textarea
          rows={2}
          value={closedMessage}
          onChange={(e) => setClosedMessage(e.target.value)}
          placeholder="Pesan yang muncul di layar pelanggan saat kafe libur atau di luar jam buka..."
          className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1E8E3E] focus:outline-none text-xs font-normal text-slate-800 transition"
        />
      </div>

      {/* Jumlah Meja & PIN Admin */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
        <div>
          <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5 mb-1.5">
            <Hash className="w-3.5 h-3.5 text-sky-600" />
            <span>Total Jumlah Meja (1 – 100)</span>
          </label>
          <input
            type="number"
            min={1}
            max={100}
            value={tableCount}
            onChange={(e) => setTableCount(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1E8E3E] focus:outline-none text-sm font-medium text-slate-900 transition"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5 mb-1.5">
            <KeyRound className="w-3.5 h-3.5 text-violet-600" />
            <span>PIN Akses Kasir / Admin</span>
          </label>
          <input
            type="text"
            maxLength={8}
            value={adminPin}
            onChange={(e) => setAdminPin(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#1E8E3E] focus:outline-none text-sm font-semibold text-slate-900 tracking-widest transition"
          />
        </div>
      </div>
    </div>
  );
}