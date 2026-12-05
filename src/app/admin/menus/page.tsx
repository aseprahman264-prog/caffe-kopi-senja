'use client';

import React, { useState, useCallback } from 'react';
import { useCafe, DEFAULT_CATEGORIES } from '@/context/CafeContext';
import { MenuItem } from '@/types/cafe';
import { ICON_MAP, THEME_STYLES } from '@/components/admin/menus/categoryConfig';
import MenuStatsCards from '@/components/admin/menus/MenuStatsCards';
import CategoryManagerPanel from '@/components/admin/menus/CategoryManagerPanel';
import MenuFormPanel from '@/components/admin/menus/MenuFormPanel';
import AdminActionFeedback, {
  AdminFeedbackData,
  AdminFeedbackType,
} from '@/components/admin/AdminActionFeedback';
import {
  Search,
  Check,
  XCircle,
  Plus,
  Pencil,
  Trash2,
  LayoutGrid,
  Coffee,
  FolderPlus,
} from 'lucide-react';

export default function AdminMenusCrudPage() {
  const {
    menus,
    settings,
    createMenu,
    updateMenu,
    deleteMenu,
    toggleMenuAvailability,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useCafe();

  const categories =
    settings.categories && settings.categories.length > 0
      ? settings.categories
      : DEFAULT_CATEGORIES;

  const [menuCategoryFilter, setMenuCategoryFilter] = useState<string>('All');
  const [menuSearch, setMenuSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuItem | null>(null);
  const [isCategoryPanelOpen, setIsCategoryPanelOpen] = useState(false);

  // State Modal Spinner -> Card Alert Tengah
  const [feedback, setFeedback] = useState<AdminFeedbackData | null>(null);

  const showAdminAlert = useCallback(
    (message: string, type: AdminFeedbackType = 'success') => {
      const titleMap: Record<AdminFeedbackType, string> = {
        success: 'Berhasil Disimpan!',
        warning: 'Status Diperbarui',
        danger: 'Data Dihapus',
      };
      const loadingMap: Record<AdminFeedbackType, string> = {
        success: 'Menyimpan ke Katalog...',
        warning: 'Memperbarui Status...',
        danger: 'Menghapus Data...',
      };

      setFeedback({
        title: titleMap[type],
        message,
        type,
        loadingText: loadingMap[type],
      });
    },
    []
  );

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

  const openCreateForm = () => {
    setEditingMenu(null);
    setIsFormOpen(true);
  };

  const openEditForm = (item: MenuItem) => {
    setEditingMenu(item);
    setIsFormOpen(true);
  };

  const handleToggleStock = async (item: MenuItem) => {
    await toggleMenuAvailability(item.id);
    if (item.available) {
      showAdminAlert(`Stok "${item.name}" diubah menjadi Habis.`, 'warning');
    } else {
      showAdminAlert(`Stok "${item.name}" kembali Ready!`, 'success');
    }
  };

  const handleDelete = async (item: MenuItem) => {
    const confirmed = window.confirm(`Hapus menu "${item.name}" secara permanen?`);
    if (!confirmed) return;
    await deleteMenu(item.id);
    showAdminAlert(`Menu "${item.name}" berhasil dihapus dari katalog.`, 'danger');
  };

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      {/* OVERLAY SPINNER ORBIT -> CARD ALERT TENGAH */}
      <AdminActionFeedback
        feedback={feedback}
        onClose={() => setFeedback(null)}
      />

      {/* 4 CARD STATISTIK */}
      <MenuStatsCards
        availableCount={availableCount}
        outOfStockCount={outOfStockCount}
        totalCount={menus.length}
        featuredCount={featuredCount}
      />

      {/* PANEL KELOLA KATEGORI */}
      {isCategoryPanelOpen && (
        <CategoryManagerPanel
          categories={categories}
          menus={menus}
          activeFilter={menuCategoryFilter}
          onResetFilter={() => setMenuCategoryFilter('All')}
          onAddCategory={addCategory}
          onUpdateCategory={updateCategory}
          onDeleteCategory={deleteCategory}
          onClose={() => setIsCategoryPanelOpen(false)}
          onNotify={showAdminAlert}
        />
      )}

      {/* FORM TAMBAH / EDIT MENU */}
      {isFormOpen && (
        <MenuFormPanel
          key={editingMenu ? editingMenu.id : 'create-new-menu'}
          editingMenu={editingMenu}
          categories={categories}
          onCreateMenu={createMenu}
          onUpdateMenu={updateMenu}
          onClose={() => {
            setIsFormOpen(false);
            setEditingMenu(null);
          }}
          onNotify={showAdminAlert}
        />
      )}

      {/* TOOLBAR PENCARIAN & TOMBOL AKSI */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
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
            onClick={() => setIsCategoryPanelOpen((prev) => !prev)}
            className="px-3.5 py-2.5 rounded-2xl bg-violet-50 hover:bg-violet-100 border border-violet-200 text-violet-700 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 active:scale-95 transition shrink-0 cursor-pointer"
          >
            <FolderPlus className="w-4 h-4" />
            <span>Kategori</span>
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-1.5 active:scale-95 transition shadow-2xs shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Menu</span>
          </button>
        </div>

        {/* FILTER IKON KATEGORI DINAMIS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setMenuCategoryFilter('All')}
            className={`py-2 px-3.5 rounded-2xl border flex items-center gap-2 whitespace-nowrap transition active:scale-95 cursor-pointer shrink-0 ${
              menuCategoryFilter === 'All'
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                : 'bg-white border-slate-200/90 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/40'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-lg flex items-center justify-center transition ${
                menuCategoryFilter === 'All'
                  ? 'bg-white/20 text-white'
                  : 'bg-emerald-100 text-emerald-600'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs font-extrabold tracking-tight leading-none">Semua</span>
          </button>

          {categories.map((cat) => {
            const Icon = ICON_MAP[cat.iconName] || Coffee;
            const theme = THEME_STYLES[cat.colorTheme] || THEME_STYLES.amber;
            const isActive = menuCategoryFilter === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setMenuCategoryFilter(cat.id)}
                className={`py-2 px-3.5 rounded-2xl border flex items-center gap-2 whitespace-nowrap transition active:scale-95 cursor-pointer shrink-0 ${
                  isActive
                    ? theme.activeStyle
                    : `bg-white border-slate-200/90 text-slate-700 ${theme.hoverStyle}`
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center transition ${
                    isActive ? 'bg-white/20 text-white' : theme.iconStyle
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </span>
                <span className="text-xs font-extrabold tracking-tight leading-none">
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* GRID DAFTAR MENU */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredMenus.map((item) => {
          const photoCount = item.images?.length || 1;
          return (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-slate-200/80 p-4 flex flex-col justify-between gap-3.5 shadow-2xs"
            >
              <div className="flex items-start gap-3">
                <div className="relative shrink-0">
                  <img
                    src={item.image}
                    alt={item.name}
                    className={`w-16 h-16 rounded-2xl object-cover bg-slate-100 ${
                      !item.available ? 'grayscale opacity-50' : ''
                    }`}
                  />
                  {photoCount > 1 && (
                    <span className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded-md bg-slate-900 text-white text-[9px] font-extrabold shadow-xs">
                      {photoCount} foto
                    </span>
                  )}
                </div>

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

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleStock(item)}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold border inline-flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer ${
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
                  className="p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 active:scale-95 transition cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(item)}
                  aria-label={`Hapus ${item.name}`}
                  className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 active:scale-95 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}