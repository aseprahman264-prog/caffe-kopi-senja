'use client';

import React, { useState } from 'react';
import { CategoryConfig, MenuItem } from '@/types/cafe';
import { ICON_MAP, THEME_STYLES } from './categoryConfig';
import { Coffee, Pencil, Trash2, X, Save, FolderPlus } from 'lucide-react';

interface CategoryManagerPanelProps {
  categories: CategoryConfig[];
  menus: MenuItem[];
  activeFilter: string;
  onResetFilter: () => void;
  onAddCategory: (cat: CategoryConfig) => Promise<void>;
  onUpdateCategory: (oldId: string, updated: CategoryConfig) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
  onClose: () => void;
  onNotify: (message: string, type?: 'success' | 'warning' | 'danger') => void;
}

export default function CategoryManagerPanel({
  categories,
  menus,
  activeFilter,
  onResetFilter,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onClose,
  onNotify,
}: CategoryManagerPanelProps) {
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState<CategoryConfig['iconName']>('Coffee');
  const [catTheme, setCatTheme] = useState<CategoryConfig['colorTheme']>('amber');

  const resetForm = () => {
    setEditingCatId(null);
    setCatName('');
    setCatIcon('Coffee');
    setCatTheme('amber');
  };

  const startEdit = (cat: CategoryConfig) => {
    setEditingCatId(cat.id);
    setCatName(cat.label);
    setCatIcon(cat.iconName);
    setCatTheme(cat.colorTheme);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = catName.trim();
    if (!trimmed) return;

    if (editingCatId) {
      await onUpdateCategory(editingCatId, {
        id: trimmed,
        label: trimmed,
        iconName: catIcon,
        colorTheme: catTheme,
      });
      onNotify(`Kategori "${trimmed}" berhasil diperbarui!`, 'success');
    } else {
      await onAddCategory({
        id: trimmed,
        label: trimmed,
        iconName: catIcon,
        colorTheme: catTheme,
      });
      onNotify(`Kategori baru "${trimmed}" berhasil ditambahkan!`, 'success');
    }
    resetForm();
  };

  const handleDelete = async (cat: CategoryConfig) => {
    if (categories.length <= 1) {
      onNotify('Minimal harus ada 1 kategori menu.', 'warning');
      return;
    }
    const confirmed = window.confirm(
      `Hapus kategori "${cat.label}"? Menu di kategori ini tetap tersimpan.`
    );
    if (!confirmed) return;

    await onDeleteCategory(cat.id);
    if (activeFilter === cat.id) onResetFilter();
    if (editingCatId === cat.id) resetForm();
    onNotify(`Kategori "${cat.label}" berhasil dihapus.`, 'danger');
  };

  return (
    <div className="bg-white rounded-3xl border border-violet-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-violet-50 border border-violet-200/80 text-violet-600 flex items-center justify-center shrink-0">
            <FolderPlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900">
              Kelola Kategori Menu
            </h2>
            <p className="text-xs text-slate-500 font-normal">
              Kategori yang ditambah atau diedit otomatis tampil di halaman pelanggan
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            onClose();
          }}
          aria-label="Tutup panel kategori"
          className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200/80 text-slate-600 flex items-center justify-center transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <form
        onSubmit={handleSave}
        className="grid grid-cols-1 md:grid-cols-12 gap-3.5 bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80"
      >
        <div className="md:col-span-5">
          <label className="text-xs font-medium text-slate-700">
            {editingCatId ? 'Edit Nama Kategori' : 'Nama Kategori Baru'}
          </label>
          <input
            type="text"
            required
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Contoh: Dessert / Manual Brew"
            className="w-full mt-1.5 px-3.5 py-2 rounded-2xl bg-white border border-slate-200 text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:border-violet-500"
          />
        </div>

        <div className="md:col-span-4">
          <label className="text-xs font-medium text-slate-700">Pilih Ikon</label>
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {(Object.keys(ICON_MAP) as CategoryConfig['iconName'][]).map((iconKey) => {
              const IconComp = ICON_MAP[iconKey];
              const selected = catIcon === iconKey;
              return (
                <button
                  key={iconKey}
                  type="button"
                  onClick={() => setCatIcon(iconKey)}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition cursor-pointer ${
                    selected
                      ? 'bg-violet-600 border-violet-600 text-white shadow-2xs'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <IconComp className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="md:col-span-3 flex flex-col justify-between gap-2">
          <div>
            <label className="text-xs font-medium text-slate-700">Warna</label>
            <div className="flex items-center gap-1.5 mt-1.5">
              {(Object.keys(THEME_STYLES) as CategoryConfig['colorTheme'][]).map((themeKey) => (
                <button
                  key={themeKey}
                  type="button"
                  onClick={() => setCatTheme(themeKey)}
                  className={`w-6 h-6 rounded-full transition cursor-pointer ${
                    THEME_STYLES[themeKey].swatch
                  } ${
                    catTheme === themeKey
                      ? 'ring-2 ring-offset-2 ring-slate-800 scale-110'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 mt-1">
            {editingCatId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-2 rounded-full bg-slate-200 hover:bg-slate-300/80 text-slate-700 text-xs font-medium cursor-pointer"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              className="flex-1 py-2 px-3.5 rounded-full bg-violet-600 hover:bg-violet-700 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{editingCatId ? 'Update' : 'Tambah'}</span>
            </button>
          </div>
        </div>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {categories.map((cat) => {
          const IconComp = ICON_MAP[cat.iconName] || Coffee;
          const style = THEME_STYLES[cat.colorTheme] || THEME_STYLES.amber;
          const countInCat = menus.filter((m) => m.category === cat.id).length;

          return (
            <div
              key={cat.id}
              className="p-3 rounded-2xl bg-white border border-slate-200/90 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${style.iconStyle}`}
                >
                  <IconComp className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">{cat.label}</p>
                  <p className="text-[11px] text-slate-400 font-normal">{countInCat} menu</p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  aria-label={`Edit kategori ${cat.label}`}
                  className="p-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(cat)}
                  aria-label={`Hapus kategori ${cat.label}`}
                  className="p-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}