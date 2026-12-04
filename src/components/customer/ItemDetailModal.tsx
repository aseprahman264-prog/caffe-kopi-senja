'use client';

import React, { useState } from 'react';
import { MenuItem } from '@/types/cafe';
import { X, Star, Minus, Plus, MessageSquarePlus, Sparkles, Check, Clock } from 'lucide-react';

interface ItemDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAdd: (payload: {
    menu: MenuItem;
    qty: number;
    variant: string;
    sugarOrSize: string;
    addons: string[];
    addonPrice: number;
    notes: string;
  }) => void;
}

const DRINK_ADDONS = [
  { name: 'Extra Espresso Shot', price: 6000 },
  { name: 'Ganti Oat Milk', price: 8000 },
  { name: 'Caramel Drizzle', price: 4000 },
];

const FOOD_ADDONS = [
  { name: 'Extra Keju Parmesan', price: 6000 },
  { name: 'Telur Mata Sapi / Onsen', price: 5000 },
  { name: 'Sambal Matah / Chili Oil', price: 3000 },
];

export default function ItemDetailModal({ item, onClose, onAdd }: ItemDetailModalProps) {
  const isDrink = item?.category === 'Coffee' || item?.category === 'Non-Coffee';
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState(isDrink ? 'Ice (Dingin)' : 'Tidak Pedas');
  const [sugarOrSize, setSugarOrSize] = useState(isDrink ? 'Normal Sugar' : 'Porsi Reguler');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  if (!item) return null;

  const availableAddons = isDrink ? DRINK_ADDONS : FOOD_ADDONS;

  const toggleAddon = (name: string) => {
    setSelectedAddons((prev) => (prev.includes(name) ? prev.filter((a) => a !== name) : [...prev, name]));
  };

  const addonTotal = selectedAddons.reduce((sum, name) => {
    const found = availableAddons.find((a) => a.name === name);
    return sum + (found ? found.price : 0);
  }, 0);

  const finalPrice = (item.price + addonTotal) * qty;

  const handleConfirm = () => {
    onAdd({
      menu: item,
      qty,
      variant,
      sugarOrSize,
      addons: selectedAddons,
      addonPrice: addonTotal,
      notes: notes.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        {/* Header Gambar Bersih Tanpa Teks Menumpuk */}
        <div className="relative h-48 sm:h-56 bg-slate-100 shrink-0">
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white text-slate-700 shadow-md flex items-center justify-center hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Info Menu, Opsi & Catatan */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Judul, Rating, Harga & Deskripsi di Area Putih */}
          <div className="space-y-2 border-b border-slate-100 pb-4">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {item.rating.toFixed(1)} ({item.reviewsCount} ulasan)
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 bg-sky-50 px-2.5 py-1 rounded-full">
                <Clock className="w-3.5 h-3.5" />
                {item.prepTime}
              </span>
            </div>

            <div className="flex items-start justify-between gap-3 pt-1">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">{item.name}</h2>
              <p className="text-base sm:text-lg font-extrabold text-emerald-600 shrink-0">
                Rp {item.price.toLocaleString('id-ID')}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{item.description}</p>
          </div>

          {/* Pilihan 1 */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              {isDrink ? 'Pilih Penyajian' : 'Tingkat Kepedasan'}
            </label>
            <div className="grid grid-cols-2 gap-2.5 mt-2">
              {(isDrink ? ['Ice (Dingin)', 'Hot (Panas)'] : ['Tidak Pedas', 'Pedas Sedang']).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setVariant(opt)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                    variant === opt
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Pilihan 2 */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
              {isDrink ? 'Takaran Gula' : 'Pilihan Porsi'}
            </label>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {(isDrink ? ['Normal Sugar', 'Less Sugar', 'No Sugar'] : ['Porsi Reguler', 'Upsize (+25%)', 'Sharing']).map(
                (opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSugarOrSize(opt)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold border transition ${
                      sugarOrSize === opt
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Extra Topping */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Tambahan / Extra Topping (Opsional)
            </label>
            <div className="space-y-2 mt-2">
              {availableAddons.map((addon) => {
                const checked = selectedAddons.includes(addon.name);
                return (
                  <button
                    key={addon.name}
                    type="button"
                    onClick={() => toggleAddon(addon.name)}
                    className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs font-semibold transition ${
                      checked ? 'border-emerald-500 bg-emerald-50 text-emerald-950' : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`w-4 h-4 rounded-md flex items-center justify-center ${
                          checked ? 'bg-emerald-600 text-white' : 'border border-slate-300'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                      {addon.name}
                    </span>
                    <span className="text-slate-500">+Rp {addon.price.toLocaleString('id-ID')}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Catatan Khusus */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <MessageSquarePlus className="w-3.5 h-3.5 text-rose-500" /> Catatan untuk Barista / Dapur
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={
                isDrink
                  ? 'Contoh: Es batunya dipisah ya mas, jangan terlalu manis...'
                  : 'Contoh: Tanpa daun bawang, saus dipisah ya...'
              }
              className="w-full mt-2 p-3 rounded-2xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-500 bg-slate-50"
            />
          </div>
        </div>

        {/* Footer Modal: Tombol Hijau */}
        <div className="p-4 border-t border-slate-100 bg-white flex items-center gap-3 shrink-0">
          <div className="flex items-center gap-3 bg-slate-100 px-3 py-2 rounded-2xl">
            <button
              type="button"
              onClick={() => setQty(Math.max(1, qty - 1))}
              className="w-7 h-7 rounded-xl bg-white shadow-2xs flex items-center justify-center text-slate-700"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-extrabold text-sm w-4 text-center text-slate-900">{qty}</span>
            <button
              type="button"
              onClick={() => setQty(qty + 1)}
              className="w-7 h-7 rounded-xl bg-white shadow-2xs flex items-center justify-center text-slate-700"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 py-3.5 px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm active:scale-95 transition"
          >
            Tambah • Rp {finalPrice.toLocaleString('id-ID')}
          </button>
        </div>
      </div>
    </div>
  );
}