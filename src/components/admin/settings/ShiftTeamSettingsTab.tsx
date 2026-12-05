'use client';

import React, { useState } from 'react';
import {
  UserCheck,
  ShieldCheck,
  ClipboardCheck,
  User,
  UserCog,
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
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-[#0D6E33] flex items-center justify-center shrink-0 mt-0.5">
          <ClipboardCheck className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Penanggung Jawab Shift (Otomatis Tercetak di Laporan PDF & Excel)
          </h3>
          <p className="text-xs font-normal text-slate-500 mt-0.5">
            Tambahkan daftar nama kasir & manager, lalu klik nama yang sedang bertugas hari ini.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Daftar & Pilihan Kasir */}
        <div className="p-4 sm:p-5 rounded-3xl bg-slate-50/90 border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-[#0D6E33]" />
              <span>Daftar Kasir & Shift Aktif</span>
            </span>
            <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-700">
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
              className="flex-1 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1E8E3E]"
            />
            <button
              type="button"
              onClick={handleAddCashier}
              className="px-4 py-2 rounded-full bg-[#1E8E3E] hover:bg-[#167330] text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {cashiers.map((name) => {
              const isSelected = activeCashier === name;
              return (
                <div
                  key={name}
                  className={`inline-flex items-center gap-1.5 pl-3.5 pr-1.5 py-1.5 rounded-full border text-xs font-medium transition ${
                    isSelected
                      ? 'bg-[#1E8E3E] border-[#1E8E3E] text-white shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveCashier(name)}
                    className="inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {isSelected ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <User className="w-3.5 h-3.5 text-[#0D6E33] shrink-0" />
                    )}
                    <span>{name}</span>
                  </button>
                  {cashiers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveCashier(name)}
                      title="Hapus kasir"
                      className={`p-0.5 rounded-full cursor-pointer transition ${
                        isSelected
                          ? 'hover:bg-[#167330] text-emerald-100'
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
        <div className="p-4 sm:p-5 rounded-3xl bg-slate-50/90 border border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-sky-600" />
              <span>Manager / Penanggung Jawab</span>
            </span>
            <span className="text-[10px] font-medium px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200/80 text-sky-700">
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
              className="flex-1 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-sky-500"
            />
            <button
              type="button"
              onClick={handleAddManager}
              className="px-4 py-2 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {managers.map((name) => {
              const isSelected = activeManager === name;
              return (
                <div
                  key={name}
                  className={`inline-flex items-center gap-1.5 pl-3.5 pr-1.5 py-1.5 rounded-full border text-xs font-medium transition ${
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
                    {isSelected ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <UserCog className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    )}
                    <span>{name}</span>
                  </button>
                  {managers.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveManager(name)}
                      title="Hapus manager"
                      className={`p-0.5 rounded-full cursor-pointer transition ${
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