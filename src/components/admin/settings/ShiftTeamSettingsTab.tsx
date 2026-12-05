'use client';

import React, { useState } from 'react';
import {
  UserCheck,
  ShieldCheck,
  Plus,
  X,
  CheckCircle2,
} from 'lucide-react';

interface ShiftTeamSettingsTabProps {
  cashiers: string[];
  setCashiers: React.Dispatch<React.SetStateAction<string[]>>;
  managers: string[];
  setManagers: React.Dispatch<React.SetStateAction<string[]>>;
  activeCashier: string;
  setActiveCashier: (v: string) => void;
  activeManager: string;
  setActiveManager: (v: string) => void;
}

export default function ShiftTeamSettingsTab({
  cashiers,
  setCashiers,
  managers,
  setManagers,
  activeCashier,
  setActiveCashier,
  activeManager,
  setActiveManager,
}: ShiftTeamSettingsTabProps) {
  const [newCashierName, setNewCashierName] = useState('');
  const [newManagerName, setNewManagerName] = useState('');

  const handleAddCashier = () => {
    const trimmed = newCashierName.trim();
    if (!trimmed) return;
    if (!cashiers.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setCashiers((prev) => [...prev, trimmed]);
    }
    setActiveCashier(trimmed);
    setNewCashierName('');
  };

  const handleRemoveCashier = (nameToRemove: string) => {
    if (cashiers.length <= 1) return;
    const nextList = cashiers.filter((c) => c !== nameToRemove);
    setCashiers(nextList);
    if (activeCashier === nameToRemove) {
      setActiveCashier(nextList[0] || 'Kasir Utama');
    }
  };

  const handleAddManager = () => {
    const trimmed = newManagerName.trim();
    if (!trimmed) return;
    if (!managers.some((m) => m.toLowerCase() === trimmed.toLowerCase())) {
      setManagers((prev) => [...prev, trimmed]);
    }
    setActiveManager(trimmed);
    setNewManagerName('');
  };

  const handleRemoveManager = (nameToRemove: string) => {
    if (managers.length <= 1) return;
    const nextList = managers.filter((m) => m !== nameToRemove);
    setManagers(nextList);
    if (activeManager === nameToRemove) {
      setActiveManager(nextList[0] || 'Manager Operasional');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-extrabold text-slate-900">
          Penanggung Jawab Shift (Otomatis Tercetak di Laporan PDF & Excel)
        </h3>
        <p className="text-xs text-slate-500">
          Tambahkan daftar nama kasir & manager, lalu klik nama yang sedang bertugas hari ini.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Daftar & Pilihan Kasir */}
        <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              Daftar Kasir & Shift Aktif
            </span>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
              Aktif: {activeCashier}
            </span>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newCashierName}
              onChange={(e) => setNewCashierName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCashier();
                }
              }}
              placeholder="Tambah nama kasir baru..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold focus:outline-none focus:border-emerald-500"
            />
            <button
              type="button"
              onClick={handleAddCashier}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {cashiers.map((name) => {
              const isSelected = activeCashier === name;
              return (
                <div
                  key={name}
                  className={`inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                    isSelected
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveCashier(name)}
                    className="inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{name}</span>
                  </button>
                  {cashiers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCashier(name)}
                      title="Hapus kasir"
                      className={`p-0.5 rounded-lg cursor-pointer transition ${
                        isSelected
                          ? 'hover:bg-emerald-700 text-emerald-100'
                          : 'hover:bg-rose-50 text-slate-400 hover:text-rose-600'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Daftar & Pilihan Manager */}
        <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-sky-600" />
              Manager / Penanggung Jawab
            </span>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-sky-100 text-sky-700">
              Aktif: {activeManager}
            </span>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newManagerName}
              onChange={(e) => setNewManagerName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddManager();
                }
              }}
              placeholder="Tambah nama manager / PIC..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold focus:outline-none focus:border-sky-500"
            />
            <button
              type="button"
              onClick={handleAddManager}
              className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer transition"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {managers.map((name) => {
              const isSelected = activeManager === name;
              return (
                <div
                  key={name}
                  className={`inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                    isSelected
                      ? 'bg-sky-600 border-sky-600 text-white shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveManager(name)}
                    className="inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{name}</span>
                  </button>
                  {managers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveManager(name)}
                      title="Hapus manager"
                      className={`p-0.5 rounded-lg cursor-pointer transition ${
                        isSelected
                          ? 'hover:bg-sky-700 text-sky-100'
                          : 'hover:bg-rose-50 text-slate-400 hover:text-rose-600'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}