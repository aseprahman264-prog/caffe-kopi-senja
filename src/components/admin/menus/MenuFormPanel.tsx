'use client';

import React, { useState, useRef } from 'react';
import {
  Category,
  CategoryConfig,
  MenuItem,
  MenuOptionGroup,
  MenuAddonOption,
} from '@/types/cafe';
import { FALLBACK_IMAGE } from './categoryConfig';
import {
  Plus,
  Trash2,
  X,
  UploadCloud,
  Clock,
  Tag,
  Save,
  ImagePlus,
  SlidersHorizontal,
  Star,
  UtensilsCrossed,
} from 'lucide-react';

interface MenuFormPanelProps {
  editingMenu: MenuItem | null;
  categories: CategoryConfig[];
  onCreateMenu: (data: Omit<MenuItem, 'id' | 'rating' | 'reviewsCount'>) => Promise<void>;
  onUpdateMenu: (id: string, data: Partial<MenuItem>) => Promise<void>;
  onClose: () => void;
  onNotify: (message: string, type?: 'success' | 'warning' | 'danger') => void;
}

export default function MenuFormPanel({
  editingMenu,
  categories,
  onCreateMenu,
  onUpdateMenu,
  onClose,
  onNotify,
}: MenuFormPanelProps) {
  const isDrinkInitial =
    !editingMenu ||
    editingMenu.category === 'Coffee' ||
    editingMenu.category === 'Non-Coffee';

  const [name, setName] = useState(editingMenu?.name || '');
  const [description, setDescription] = useState(editingMenu?.description || '');
  const [price, setPrice] = useState(editingMenu ? String(editingMenu.price) : '');
  const [category, setCategory] = useState<Category>(
    editingMenu?.category || categories[0]?.id || 'Coffee'
  );
  const [menuImages, setMenuImages] = useState<string[]>(() => {
    if (!editingMenu) return [];
    if (editingMenu.images && editingMenu.images.length > 0) return editingMenu.images;
    return editingMenu.image ? [editingMenu.image] : [];
  });
  const [prepTime, setPrepTime] = useState(editingMenu?.prepTime || '5 mnt');
  const [badge, setBadge] = useState<'Best Seller' | 'Chef Pick' | 'New' | ''>(
    editingMenu?.badge || ''
  );
  const [available, setAvailable] = useState(editingMenu ? editingMenu.available : true);
  const [uploadError, setUploadError] = useState('');

  const [optionGroups, setOptionGroups] = useState<MenuOptionGroup[]>(() => {
    if (editingMenu?.optionGroups && editingMenu.optionGroups.length > 0) {
      return editingMenu.optionGroups;
    }
    if (!editingMenu) {
      return [
        { id: 'grp-1', title: 'Pilih Penyajian', choices: ['Ice (Dingin)', 'Hot (Panas)'] },
        { id: 'grp-2', title: 'Takaran Gula', choices: ['Normal Sugar', 'Less Sugar', 'No Sugar'] },
      ];
    }
    return isDrinkInitial
      ? [
          { id: 'grp-1', title: 'Pilih Penyajian', choices: ['Ice (Dingin)', 'Hot (Panas)'] },
          { id: 'grp-2', title: 'Takaran Gula', choices: ['Normal Sugar', 'Less Sugar', 'No Sugar'] },
        ]
      : [
          { id: 'grp-1', title: 'Tingkat Kepedasan', choices: ['Tidak Pedas', 'Pedas Sedang'] },
          { id: 'grp-2', title: 'Pilihan Porsi', choices: ['Porsi Reguler', 'Upsize (+25%)'] },
        ];
  });

  const [customAddons, setCustomAddons] = useState<MenuAddonOption[]>(() => {
    if (editingMenu?.customAddons && editingMenu.customAddons.length > 0) {
      return editingMenu.customAddons;
    }
    if (!editingMenu) {
      return [
        { name: 'Extra Espresso Shot', price: 6000 },
        { name: 'Ganti Oat Milk', price: 8000 },
      ];
    }
    return isDrinkInitial
      ? [
          { name: 'Extra Espresso Shot', price: 6000 },
          { name: 'Ganti Oat Milk', price: 8000 },
          { name: 'Caramel Drizzle', price: 4000 },
        ]
      : [
          { name: 'Extra Keju Parmesan', price: 6000 },
          { name: 'Telur Mata Sapi / Onsen', price: 5000 },
        ];
  });

  const [newChoiceInputs, setNewChoiceInputs] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const compressImageFile = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new window.Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 640;
          const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Gagal memproses gambar'));
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = () => reject(new Error('Gambar rusak'));
        img.src = event.target?.result as string;
      };
      reader.onerror = () => reject(new Error('Gagal membaca file'));
      reader.readAsDataURL(file);
    });
  };

  const handleMultiImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const invalid = files.find((f) => !f.type.startsWith('image/'));
    if (invalid) {
      setUploadError('Semua file harus berupa gambar (JPG, PNG, atau WEBP).');
      return;
    }

    const remainingSlots = Math.max(0, 5 - menuImages.length);
    if (remainingSlots === 0) {
      setUploadError('Maksimal 5 foto per menu.');
      return;
    }

    setUploadError('');
    try {
      const filesToProcess = files.slice(0, remainingSlots);
      const compressedList = await Promise.all(filesToProcess.map(compressImageFile));
      setMenuImages((prev) => [...prev, ...compressedList].slice(0, 5));
    } catch {
      setUploadError('Sebagian foto gagal diproses. Coba pilih ulang.');
    } finally {
      e.target.value = '';
    }
  };

  const setAsPrimaryPhoto = (index: number) => {
    if (index === 0) return;
    setMenuImages((prev) => {
      const target = prev[index];
      if (!target) return prev;
      const rest = prev.filter((_, i) => i !== index);
      return [target, ...rest];
    });
  };

  const removePhotoAt = (index: number) => {
    setMenuImages((prev) => prev.filter((_, i) => i !== index));
  };

  const applyDrinkPreset = () => {
    setOptionGroups([
      { id: 'grp-1', title: 'Pilih Penyajian', choices: ['Ice (Dingin)', 'Hot (Panas)'] },
      { id: 'grp-2', title: 'Takaran Gula', choices: ['Normal Sugar', 'Less Sugar', 'No Sugar'] },
    ]);
    setCustomAddons([
      { name: 'Extra Espresso Shot', price: 6000 },
      { name: 'Ganti Oat Milk', price: 8000 },
      { name: 'Caramel Drizzle', price: 4000 },
    ]);
  };

  const applyFoodPreset = () => {
    setOptionGroups([
      { id: 'grp-1', title: 'Tingkat Kepedasan', choices: ['Tidak Pedas', 'Pedas Sedang', 'Extra Pedas'] },
      { id: 'grp-2', title: 'Pilihan Porsi', choices: ['Porsi Reguler', 'Upsize (+25%)'] },
    ]);
    setCustomAddons([
      { name: 'Extra Keju Parmesan', price: 6000 },
      { name: 'Telur Mata Sapi / Onsen', price: 5000 },
      { name: 'Sambal Matah / Chili Oil', price: 3000 },
    ]);
  };

  const addOptionGroup = () => {
    const newId = `grp-${Date.now()}`;
    setOptionGroups((prev) => [
      ...prev,
      { id: newId, title: 'Pilihan Tambahan', choices: ['Opsi 1', 'Opsi 2'] },
    ]);
  };

  const updateGroupTitle = (groupId: string, title: string) => {
    setOptionGroups((prev) => prev.map((g) => (g.id === groupId ? { ...g, title } : g)));
  };

  const removeOptionGroup = (groupId: string) => {
    setOptionGroups((prev) => prev.filter((g) => g.id !== groupId));
  };

  const addChoiceToGroup = (groupId: string) => {
    const val = (newChoiceInputs[groupId] || '').trim();
    if (!val) return;
    setOptionGroups((prev) =>
      prev.map((g) =>
        g.id === groupId && !g.choices.includes(val)
          ? { ...g, choices: [...g.choices, val] }
          : g
      )
    );
    setNewChoiceInputs((prev) => ({ ...prev, [groupId]: '' }));
  };

  const removeChoiceFromGroup = (groupId: string, choice: string) => {
    setOptionGroups((prev) =>
      prev.map((g) =>
        g.id === groupId ? { ...g, choices: g.choices.filter((c) => c !== choice) } : g
      )
    );
  };

  const addAddonRow = () => {
    setCustomAddons((prev) => [...prev, { name: '', price: 5000 }]);
  };

  const updateAddonRow = (idx: number, field: 'name' | 'price', value: string) => {
    setCustomAddons((prev) =>
      prev.map((item, i) =>
        i === idx
          ? {
              ...item,
              [field]: field === 'price' ? Math.max(0, Number(value) || 0) : value,
            }
          : item
      )
    );
  };

  const removeAddonRow = (idx: number) => {
    setCustomAddons((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim() || !description.trim() || isNaN(numericPrice) || numericPrice <= 0) return;

    if (menuImages.length === 0) {
      setUploadError('Silakan upload minimal 1 foto menu terlebih dahulu.');
      return;
    }

    const cleanedGroups = optionGroups
      .map((g) => ({
        ...g,
        title: g.title.trim() || 'Pilihan',
        choices: g.choices.filter((c) => c.trim().length > 0),
      }))
      .filter((g) => g.choices.length > 0);

    const cleanedAddons = customAddons
      .map((a) => ({ name: a.name.trim(), price: Math.max(0, Number(a.price) || 0) }))
      .filter((a) => a.name.length > 0);

    const payload = {
      name: name.trim(),
      description: description.trim(),
      price: numericPrice,
      category,
      image: menuImages[0] || FALLBACK_IMAGE,
      images: menuImages,
      prepTime: prepTime.trim() || '5 mnt',
      badge: badge || undefined,
      available,
      optionGroups: cleanedGroups,
      customAddons: cleanedAddons,
    };

    if (editingMenu) {
      await onUpdateMenu(editingMenu.id, payload);
      onNotify(`Perubahan menu "${payload.name}" berhasil disimpan!`, 'success');
    } else {
      await onCreateMenu(payload);
      onNotify(`Menu baru "${payload.name}" berhasil ditambahkan ke katalog!`, 'success');
    }

    onClose();
  };

  return (
    <div className="bg-white rounded-3xl border border-emerald-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900">
              {editingMenu ? `Edit Menu: ${editingMenu.name}` : 'Tambah Menu Kafe Baru'}
            </h2>
            <p className="text-xs text-slate-500 font-normal">
              Upload hingga 5 foto galeri, atur varian pilihan, dan topping tambahan
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup form menu"
          className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-600 flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Kolom Kiri: Multi-Foto Galeri Menu */}
          <div className="lg:col-span-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                <ImagePlus className="w-3.5 h-3.5 text-sky-600" />
                Galeri Foto Menu ({menuImages.length}/5)
              </label>
              {menuImages.length < 5 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-[11px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Tambah Foto
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleMultiImageUpload}
              className="hidden"
            />

            {menuImages.length === 0 ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer rounded-2xl border-2 border-dashed border-slate-300 hover:border-[#1E8E3E] bg-slate-50/80 hover:bg-emerald-50/40 transition h-52 flex flex-col items-center justify-center text-center p-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200/70 text-sky-600 flex items-center justify-center mx-auto mb-2">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <p className="text-xs font-semibold text-slate-800">
                  Klik untuk Upload Foto Menu (Bisa Pilih Banyak)
                </p>
                <p className="text-[11px] text-slate-400 font-normal mt-0.5">
                  Maksimal 5 foto • Foto pertama otomatis jadi Cover Utama
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 h-44 bg-slate-100">
                  <img
                    src={menuImages[0]}
                    alt="Cover Menu"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#1E8E3E] text-white text-[10px] font-medium inline-flex items-center gap-1 shadow-2xs">
                    <Star className="w-3 h-3 fill-white" /> Cover Utama
                  </span>
                  <button
                    type="button"
                    onClick={() => removePhotoAt(0)}
                    aria-label="Hapus foto utama"
                    className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-2xs hover:bg-rose-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {menuImages.map((imgUrl, idx) => (
                    <div
                      key={idx}
                      className={`relative group aspect-square rounded-xl overflow-hidden border-2 ${
                        idx === 0 ? 'border-[#1E8E3E]' : 'border-slate-200'
                      }`}
                    >
                      <img
                        src={imgUrl}
                        alt={`Foto ${idx + 1}`}
                        onClick={() => setAsPrimaryPhoto(idx)}
                        title={
                          idx === 0 ? 'Cover Utama' : 'Klik untuk jadikan Cover Utama'
                        }
                        className="w-full h-full object-cover cursor-pointer"
                      />
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => removePhotoAt(idx)}
                          className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-rose-600/90 text-white flex items-center justify-center opacity-90 hover:opacity-100 cursor-pointer"
                          aria-label={`Hapus foto ${idx + 1}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}

                  {menuImages.length < 5 && (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-xl border-2 border-dashed border-slate-300 hover:border-[#1E8E3E] bg-slate-50 hover:bg-emerald-50/40 flex flex-col items-center justify-center text-slate-400 hover:text-emerald-700 transition cursor-pointer"
                      title="Tambah foto lagi"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="text-[9px] font-medium mt-0.5">Foto</span>
                    </button>
                  )}
                </div>

                <p className="text-[10px] text-slate-400 font-normal">
                  Tip: Klik thumbnail mana saja untuk menjadikannya Cover Utama.
                </p>
              </div>
            )}

            {uploadError && (
              <p className="text-[11px] font-medium text-rose-600">{uploadError}</p>
            )}
          </div>

          {/* Kolom Kanan: Info Dasar Menu */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-700">Nama Menu</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Es Kopi Klepon Pandan"
                className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#1E8E3E] focus:bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700">Harga (Rp)</label>
              <input
                type="number"
                required
                min={1000}
                step={500}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="25000"
                className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#1E8E3E] focus:bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full mt-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#1E8E3E] focus:bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-slate-700">Deskripsi Menu</label>
              <textarea
                rows={2}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan komposisi dan cita rasa menu ini..."
                className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-normal text-slate-800 focus:outline-none focus:border-[#1E8E3E] focus:bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" /> Estimasi Penyajian
              </label>
              <input
                type="text"
                value={prepTime}
                onChange={(e) => setPrepTime(e.target.value)}
                placeholder="5 mnt"
                className="w-full mt-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#1E8E3E] focus:bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 flex items-center gap-1">
                <Tag className="w-3.5 h-3.5 text-violet-500" /> Label Sorotan
              </label>
              <select
                value={badge}
                onChange={(e) => setBadge(e.target.value as 'Best Seller' | 'Chef Pick' | 'New' | '')}
                className="w-full mt-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#1E8E3E] focus:bg-white"
              >
                <option value="">Tanpa Label</option>
                <option value="Best Seller">Best Seller</option>
                <option value="Chef Pick">Chef Pick</option>
                <option value="New">New</option>
              </select>
            </div>
          </div>
        </div>

        {/* Bagian Kustomisasi Opsi & Topping */}
        <div className="rounded-2xl bg-slate-50/80 border border-slate-200/80 p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-sky-50 border border-sky-200/70 text-sky-600 flex items-center justify-center">
                <SlidersHorizontal className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-xs sm:text-sm font-semibold text-slate-900">
                  Kustomisasi Pilihan & Tambahan (Tampil di Halaman Pelanggan)
                </h3>
                <p className="text-[11px] text-slate-500 font-normal">
                  Admin bebas menambah grup pilihan & topping berbayar
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={applyDrinkPreset}
                className="px-3 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-800 text-[11px] font-medium cursor-pointer"
              >
                Template Minuman
              </button>
              <button
                type="button"
                onClick={applyFoodPreset}
                className="px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-[11px] font-medium cursor-pointer"
              >
                Template Makanan
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Grup Pilihan Varian */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">
                  1. Grup Pilihan Varian ({optionGroups.length})
                </span>
                <button
                  type="button"
                  onClick={addOptionGroup}
                  className="px-3 py-1 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Grup Pilihan
                </button>
              </div>

              {optionGroups.length === 0 ? (
                <p className="text-[11px] text-slate-400 italic py-2">
                  Belum ada grup pilihan. Klik &quot;+ Grup Pilihan&quot; untuk menambahkan.
                </p>
              ) : (
                <div className="space-y-3">
                  {optionGroups.map((grp) => (
                    <div
                      key={grp.id}
                      className="p-3 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={grp.title}
                          onChange={(e) => updateGroupTitle(grp.id, e.target.value)}
                          placeholder="Judul Grup (misal: Ukuran Cup)"
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-900 focus:outline-none focus:border-sky-500"
                        />
                        <button
                          type="button"
                          onClick={() => removeOptionGroup(grp.id)}
                          className="p-1.5 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                          aria-label="Hapus Grup"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {grp.choices.map((ch) => (
                          <span
                            key={ch}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-medium text-slate-700"
                          >
                            {ch}
                            <button
                              type="button"
                              onClick={() => removeChoiceFromGroup(grp.id, ch)}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={newChoiceInputs[grp.id] || ''}
                          onChange={(e) =>
                            setNewChoiceInputs((prev) => ({
                              ...prev,
                              [grp.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addChoiceToGroup(grp.id);
                            }
                          }}
                          placeholder="Tambah opsi baru (misal: Large)..."
                          className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] focus:outline-none focus:border-sky-500"
                        />
                        <button
                          type="button"
                          onClick={() => addChoiceToGroup(grp.id)}
                          className="px-3 py-1.5 rounded-full bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-medium cursor-pointer"
                        >
                          Tambah
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Tambahan / Extra Topping */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800">
                  2. Tambahan / Extra Topping ({customAddons.length})
                </span>
                <button
                  type="button"
                  onClick={addAddonRow}
                  className="px-3 py-1 rounded-full bg-[#1E8E3E] hover:bg-[#167330] text-white text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Tambahan
                </button>
              </div>

              {customAddons.length === 0 ? (
                <p className="text-[11px] text-slate-400 italic py-2">
                  Tidak ada extra topping. Klik &quot;+ Tambahan&quot; jika ada topping berbayar.
                </p>
              ) : (
                <div className="space-y-2">
                  {customAddons.map((addon, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={addon.name}
                        onChange={(e) => updateAddonRow(idx, 'name', e.target.value)}
                        placeholder="Nama tambahan (misal: Boba)"
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1E8E3E] focus:bg-white"
                      />
                      <div className="relative w-28 shrink-0">
                        <span className="text-[10px] font-medium text-slate-400 absolute left-2 top-1/2 -translate-y-1/2">
                          Rp
                        </span>
                        <input
                          type="number"
                          min={0}
                          step={500}
                          value={addon.price}
                          onChange={(e) => updateAddonRow(idx, 'price', e.target.value)}
                          className="w-full pl-7 pr-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-right text-slate-900 focus:outline-none focus:border-[#1E8E3E] focus:bg-white"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAddonRow(idx)}
                        className="p-1.5 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer shrink-0"
                        aria-label="Hapus Tambahan"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Form */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <label className="inline-flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
              className="w-4 h-4 accent-[#1E8E3E] rounded"
            />
            <span className="text-xs sm:text-sm font-medium text-slate-700">
              Menu langsung tersedia (Ready)
            </span>
          </label>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs font-medium cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#1E8E3E] hover:bg-[#167330] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 active:scale-95 transition shadow-2xs cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{editingMenu ? 'Simpan Perubahan' : 'Simpan Menu'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}