'use client';

import React, { useState, useRef } from 'react';
import { useCafe } from '@/context/CafeContext';
import { Category, MenuItem } from '@/types/cafe';
import {
  Search,
  Check,
  XCircle,
  PackageCheck,
  Plus,
  Pencil,
  Trash2,
  X,
  UploadCloud,
  Clock,
  Tag,
  Save,
  Layers,
  Award,
  ImagePlus,
  LayoutGrid,
  Coffee,
  CupSoda,
  Croissant,
  Utensils,
} from 'lucide-react';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80';

const CATEGORY_TABS = [
  {
    id: 'All',
    label: 'Semua',
    shortLabel: 'Semua',
    icon: LayoutGrid,
    iconStyle: 'bg-emerald-100 text-emerald-600',
    hoverStyle: 'hover:border-emerald-300 hover:bg-emerald-50/40',
    activeStyle: 'bg-emerald-600 border-emerald-600 text-white shadow-xs',
  },
  {
    id: 'Coffee',
    label: 'Coffee',
    shortLabel: 'Coffee',
    icon: Coffee,
    iconStyle: 'bg-amber-100 text-amber-600',
    hoverStyle: 'hover:border-amber-300 hover:bg-amber-50/40',
    activeStyle: 'bg-amber-500 border-amber-500 text-white shadow-xs',
  },
  {
    id: 'Non-Coffee',
    label: 'Non-Coffee',
    shortLabel: 'Non-Kopi',
    icon: CupSoda,
    iconStyle: 'bg-sky-100 text-sky-600',
    hoverStyle: 'hover:border-sky-300 hover:bg-sky-50/40',
    activeStyle: 'bg-sky-600 border-sky-600 text-white shadow-xs',
  },
  {
    id: 'Snacks',
    label: 'Snacks',
    shortLabel: 'Snacks',
    icon: Croissant,
    iconStyle: 'bg-rose-100 text-rose-600',
    hoverStyle: 'hover:border-rose-300 hover:bg-rose-50/40',
    activeStyle: 'bg-rose-600 border-rose-600 text-white shadow-xs',
  },
  {
    id: 'Main Course',
    label: 'Main Course',
    shortLabel: 'Makanan',
    icon: Utensils,
    iconStyle: 'bg-violet-100 text-violet-600',
    hoverStyle: 'hover:border-violet-300 hover:bg-violet-50/40',
    activeStyle: 'bg-violet-600 border-violet-600 text-white shadow-xs',
  },
] as const;

export default function AdminMenusCrudPage() {
  const { menus, createMenu, updateMenu, deleteMenu, toggleMenuAvailability } = useCafe();
  const [menuCategoryFilter, setMenuCategoryFilter] = useState<string>('All');
  const [menuSearch, setMenuSearch] = useState('');

  // State Form Create / Update Menu
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<Category>('Coffee');
  const [image, setImage] = useState<string>('');
  const [prepTime, setPrepTime] = useState('5 mnt');
  const [badge, setBadge] = useState<'Best Seller' | 'Chef Pick' | 'New' | ''>('');
  const [available, setAvailable] = useState(true);
  const [uploadError, setUploadError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const availableCount = menus.filter((m) => m.available).length;
  const outOfStockCount = menus.length - availableCount;
  const featuredCount = menus.filter((m) => Boolean(m.badge)).length;

  const filteredMenus = menus.filter((m) => {
    const matchSearch =
      m.name.toLowerCase().includes(menuSearch.toLowerCase()) ||
      m.category.toLowerCase().includes(menuSearch.toLowerCase());
    const matchCat = menuCategoryFilter === 'All' || m.category === menuCategoryFilter;
    return matchSearch && matchCat;
  });

  // Kompresi otomatis gambar yang di-upload dari HP/Laptop agar ringan disimpan di DB & localStorage
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('File harus berupa gambar (JPG, PNG, atau WEBP).');
      return;
    }

    setUploadError('');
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
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          setImage(compressedDataUrl);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const openCreateForm = () => {
    setEditingMenu(null);
    setName('');
    setDescription('');
    setPrice('');
    setCategory('Coffee');
    setImage('');
    setPrepTime('5 mnt');
    setBadge('');
    setAvailable(true);
    setUploadError('');
    setIsFormOpen(true);
  };

  const openEditForm = (item: MenuItem) => {
    setEditingMenu(item);
    setName(item.name);
    setDescription(item.description);
    setPrice(String(item.price));
    setCategory(item.category);
    setImage(item.image);
    setPrepTime(item.prepTime);
    setBadge(item.badge || '');
    setAvailable(item.available);
    setUploadError('');
    setIsFormOpen(true);
  };

  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim() || !description.trim() || isNaN(numericPrice) || numericPrice <= 0) return;

    if (!image) {
      setUploadError('Silakan upload foto menu terlebih dahulu.');
      return;
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      price: numericPrice,
      category,
      image: image || FALLBACK_IMAGE,
      prepTime: prepTime.trim() || '5 mnt',
      badge: badge || undefined,
      available,
    };

    if (editingMenu) {
      await updateMenu(editingMenu.id, payload);
    } else {
      await createMenu(payload);
    }

    setIsFormOpen(false);
    setEditingMenu(null);
  };

  const handleDelete = async (item: MenuItem) => {
    const confirmed = window.confirm(`Hapus menu "${item.name}" secara permanen?`);
    if (!confirmed) return;
    await deleteMenu(item.id);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* 4 CARD STATISTIK: 2x2 COMPACT DI ANDROID, 4 SEJAJAR DI TABLET/DESKTOP */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {/* Card 1: Menu Tersedia */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-emerald-600 text-white p-3.5 sm:p-5 shadow-xs">
          <PackageCheck className="w-16 h-16 sm:w-24 sm:h-24 text-white/15 absolute -right-2 -bottom-3 sm:-right-3 sm:-bottom-4 pointer-events-none" />
          <div className="relative z-10 space-y-2 sm:space-y-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center">
              <PackageCheck className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <p className="text-[11px] sm:text-xs font-semibold text-emerald-100">Menu Tersedia</p>
              <p className="text-base sm:text-2xl font-extrabold tracking-tight mt-0.5">
                {availableCount} Item
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: Stok Habis */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-rose-600 text-white p-3.5 sm:p-5 shadow-xs">
          <XCircle className="w-16 h-16 sm:w-24 sm:h-24 text-white/15 absolute -right-2 -bottom-3 sm:-right-3 sm:-bottom-4 pointer-events-none" />
          <div className="relative z-10 space-y-2 sm:space-y-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center">
              <XCircle className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <p className="text-[11px] sm:text-xs font-semibold text-rose-100">Stok Habis</p>
              <p className="text-base sm:text-2xl font-extrabold tracking-tight mt-0.5">
                {outOfStockCount} Item
              </p>
            </div>
          </div>
        </div>

        {/* Card 3: Total Katalog */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-violet-600 text-white p-3.5 sm:p-5 shadow-xs">
          <Layers className="w-16 h-16 sm:w-24 sm:h-24 text-white/15 absolute -right-2 -bottom-3 sm:-right-3 sm:-bottom-4 pointer-events-none" />
          <div className="relative z-10 space-y-2 sm:space-y-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center">
              <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <p className="text-[11px] sm:text-xs font-semibold text-violet-100">Total Katalog</p>
              <p className="text-base sm:text-2xl font-extrabold tracking-tight mt-0.5">
                {menus.length} Menu
              </p>
            </div>
          </div>
        </div>

        {/* Card 4: Menu Sorotan */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-amber-500 text-white p-3.5 sm:p-5 shadow-xs">
          <Award className="w-16 h-16 sm:w-24 sm:h-24 text-white/15 absolute -right-2 -bottom-3 sm:-right-3 sm:-bottom-4 pointer-events-none" />
          <div className="relative z-10 space-y-2 sm:space-y-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 flex items-center justify-center">
              <Award className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <p className="text-[11px] sm:text-xs font-semibold text-amber-100">Menu Sorotan</p>
              <p className="text-base sm:text-2xl font-extrabold tracking-tight mt-0.5">
                {featuredCount} Item
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Panel Create / Update Menu dengan Upload Gambar Langsung */}
      {isFormOpen && (
        <div className="bg-white rounded-3xl border-2 border-emerald-500 p-5 sm:p-6 shadow-md space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                {editingMenu ? `Edit Menu: ${editingMenu.name}` : 'Tambah Menu Kafe Baru'}
              </h2>
              <p className="text-xs text-slate-400">
                Upload foto langsung dari perangkat dan simpan ke katalog pelanggan
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSaveMenu} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Kolom Kiri: Area Upload Foto Menu */}
            <div className="lg:col-span-4 space-y-2">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <ImagePlus className="w-3.5 h-3.5 text-sky-600" /> Foto Menu
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className="relative group cursor-pointer rounded-2xl border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/40 transition overflow-hidden h-52 flex flex-col items-center justify-center text-center p-4"
              >
                {image ? (
                  <>
                    <img
                      src={image}
                      alt="Preview Menu"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                    <div className="relative z-10 bg-white/90 text-slate-800 px-3.5 py-2 rounded-xl text-xs font-extrabold shadow-xs inline-flex items-center gap-1.5 opacity-95 group-hover:scale-105 transition">
                      <UploadCloud className="w-4 h-4 text-emerald-600" />
                      <span>Ganti Foto</span>
                    </div>
                  </>
                ) : (
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mx-auto">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-800">
                        Klik untuk Upload Foto Menu
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Format JPG, PNG, atau WEBP
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {uploadError && (
                <p className="text-[11px] font-bold text-rose-600">{uploadError}</p>
              )}
            </div>

            {/* Kolom Kanan: Detail Input Menu */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700">Nama Menu</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Es Kopi Klepon Pandan"
                  className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Harga (Rp)</label>
                <input
                  type="number"
                  required
                  min={1000}
                  step={500}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="25000"
                  className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Kategori</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full mt-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold focus:outline-none focus:border-emerald-500 focus:bg-white"
                >
                  <option value="Coffee">Coffee</option>
                  <option value="Non-Coffee">Non-Coffee</option>
                  <option value="Snacks">Snacks</option>
                  <option value="Main Course">Main Course</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-700">Deskripsi Menu</label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan komposisi dan cita rasa menu ini..."
                  className="w-full mt-1.5 px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-500" /> Estimasi Penyajian
                </label>
                <input
                  type="text"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  placeholder="5 mnt"
                  className="w-full mt-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:border-emerald-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-violet-500" /> Label Sorotan
                </label>
                <select
                  value={badge}
                  onChange={(e) => setBadge(e.target.value as 'Best Seller' | 'Chef Pick' | 'New' | '')}
                  className="w-full mt-1.5 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold focus:outline-none focus:border-emerald-500 focus:bg-white"
                >
                  <option value="">Tanpa Label</option>
                  <option value="Best Seller">Best Seller</option>
                  <option value="Chef Pick">Chef Pick</option>
                  <option value="New">New</option>
                </select>
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={available}
                    onChange={(e) => setAvailable(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span className="text-xs sm:text-sm font-bold text-slate-700">
                    Menu langsung tersedia (Ready)
                  </span>
                </label>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 active:scale-95 transition"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingMenu ? 'Simpan Perubahan' : 'Simpan Menu'}</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Toolbar: Pencarian + Tombol Tambah Menu, & Menu Ikon Kategori Warna-Warni */}
      <div className="space-y-3">
        {/* Baris 1: Pencarian & Tombol Tambah Menu */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Cari nama menu..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 active:scale-95 transition shadow-2xs shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Menu</span>
          </button>
        </div>

        {/* Baris 2: Menu Ikon Kategori Warna-Warni (Saat Idle maupun Saat Diklik) */}
        <div className="grid grid-cols-5 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
          {CATEGORY_TABS.map((cat) => {
            const Icon = cat.icon;
            const isActive = menuCategoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setMenuCategoryFilter(cat.id)}
                className={`py-2 px-1.5 sm:py-2 sm:px-3.5 rounded-2xl border flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 transition active:scale-95 cursor-pointer ${
                  isActive
                    ? cat.activeStyle
                    : `bg-white border-slate-200/90 text-slate-700 ${cat.hoverStyle}`
                }`}
              >
                <span
                  className={`w-7 h-7 sm:w-6 sm:h-6 rounded-xl sm:rounded-lg flex items-center justify-center transition ${
                    isActive ? 'bg-white/20 text-white' : cat.iconStyle
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span className="text-[10px] sm:text-xs font-extrabold tracking-tight leading-none">
                  <span className="sm:hidden">{cat.shortLabel}</span>
                  <span className="hidden sm:inline">{cat.label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid Daftar Menu dengan Aksi CRUD Lengkap */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredMenus.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl border border-slate-200/80 p-4 flex flex-col justify-between gap-3.5 shadow-2xs"
          >
            <div className="flex items-start gap-3">
              <img
                src={item.image}
                alt={item.name}
                className={`w-16 h-16 rounded-2xl object-cover bg-slate-100 shrink-0 ${
                  !item.available ? 'grayscale opacity-50' : ''
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 bg-sky-50 px-2 py-0.5 rounded-md">
                    {item.category}
                  </span>
                  {item.badge && (
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                      {item.badge}
                    </span>
                  )}
                </div>
                <h3 className="font-extrabold text-slate-900 text-sm truncate mt-1">{item.name}</h3>
                <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{item.description}</p>
                <p className="text-sm font-extrabold text-emerald-600 mt-1">
                  Rp {item.price.toLocaleString('id-ID')}
                </p>
              </div>
            </div>

            {/* Tombol Aksi CRUD: Toggle Ready/Habis, Edit, Hapus */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => toggleMenuAvailability(item.id)}
                className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold border inline-flex items-center justify-center gap-1.5 active:scale-95 transition ${
                  item.available
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                    : 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100'
                }`}
              >
                {item.available ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Stok Ready</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Stok Habis</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => openEditForm(item)}
                aria-label={`Edit ${item.name}`}
                className="p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 active:scale-95 transition"
              >
                <Pencil className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => handleDelete(item)}
                aria-label={`Hapus ${item.name}`}
                className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 active:scale-95 transition"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}