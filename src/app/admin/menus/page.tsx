'use client';

import React, { useState, useCallback } from 'react';
import { useCafe, DEFAULT_CATEGORIES } from '@/context/CafeContext';
import { MenuItem } from '@/types/cafe';
import { ICON_MAP, THEME_STYLES } from '@/components/admin/menus/categoryConfig';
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
  UtensilsCrossed,
  CheckCircle2,
  Sparkles,
  Package,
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
    <div className="space-y-4 sm:space-y-5 pb-10">
      {/* OVERLAY SPINNER ORBIT -> CARD ALERT TENGAH */}
      <AdminActionFeedback
        feedback={feedback}
        onClose={() => setFeedback(null)}
      />

      {/* HEADER KONTROL & RINGKASAN STOK MENU (Selaras dengan Halaman Meja & Pesanan) */}
      <div className="bg-white/95 rounded-3xl border border-slate-200/85 p-3.5 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-slate-900 text-sm sm:text-base leading-tight">
              Manajemen Stok & Katalog Menu
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                <span>{availableCount} Ready</span>
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                  outOfStockCount > 0
                    ? 'bg-rose-600 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 border border-slate-200/70'
                }`}
              >
                <XCircle
                  className={`w-3 h-3 shrink-0 ${
                    outOfStockCount > 0 ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <span>{outOfStockCount} Habis</span>
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-700 bg-sky-50 border border-sky-200/80 px-2.5 py-0.5 rounded-full">
                <Package className="w-3 h-3 text-sky-600 shrink-0" />
                <span>{menus.length} Total</span>
              </span>
              {featuredCount > 0 && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-full">
                  <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                  <span>{featuredCount} Unggulan</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsCategoryPanelOpen((prev) => !prev)}
            className="flex-1 sm:flex-initial px-3.5 py-2 rounded-full bg-violet-50 hover:bg-violet-100 border border-violet-200/80 text-violet-700 text-xs font-medium inline-flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5 text-violet-600 shrink-0" />
            <span>Kategori</span>
          </button>

          <button
            type="button"
            onClick={openCreateForm}
            className="flex-1 sm:flex-initial px-4 py-2 rounded-full bg-[#1E8E3E] hover:bg-[#167330] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 active:scale-95 transition shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Tambah Menu</span>
          </button>
        </div>
      </div>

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

      {/* TOOLBAR PENCARIAN & FILTER KATEGORI */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={menuSearch}
            onChange={(e) => setMenuSearch(e.target.value)}
            placeholder="Cari nama menu atau kategori..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white/95 border border-slate-200/90 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-[#1E8E3E]"
          />
        </div>

        {/* FILTER IKON KATEGORI DINAMIS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setMenuCategoryFilter('All')}
            className={`py-2 px-3.5 rounded-full border flex items-center gap-2 whitespace-nowrap transition active:scale-95 cursor-pointer shrink-0 ${
              menuCategoryFilter === 'All'
                ? 'bg-[#25A244] border-[#25A244] text-white shadow-2xs'
                : 'bg-white/95 border-slate-200/90 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center transition ${
                menuCategoryFilter === 'All'
                  ? 'bg-white/20 text-white'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              <LayoutGrid className="w-3 h-3" />
            </span>
            <span className="text-xs font-medium leading-none">Semua</span>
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
                className={`py-2 px-3.5 rounded-full border flex items-center gap-2 whitespace-nowrap transition active:scale-95 cursor-pointer shrink-0 ${
                  isActive
                    ? theme.activeStyle
                    : `bg-white/95 border-slate-200/90 text-slate-600 ${theme.hoverStyle}`
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center transition ${
                    isActive ? 'bg-white/20 text-white' : theme.iconStyle
                  }`}
                >
                  <Icon className="w-3 h-3" />
                </span>
                <span className="text-xs font-medium leading-none">
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* GRID DAFTAR MENU */}
      {filteredMenus.length === 0 ? (
        <div className="bg-white/95 rounded-3xl border border-slate-200/80 p-12 sm:p-16 text-center space-y-2.5 shadow-2xs">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto">
            <UtensilsCrossed className="w-7 h-7" />
          </div>
          <h3 className="font-semibold text-slate-900 text-sm sm:text-base">
            Menu Tidak Ditemukan
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Coba ubah kata kunci pencarian atau pilih kategori lain untuk melihat daftar menu.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMenus.map((item) => {
            const photoCount = item.images?.length || 1;
            return (
              <div
                key={item.id}
                className={`bg-white rounded-3xl border p-4 flex flex-col justify-between gap-3.5 shadow-2xs hover:shadow-md transition-all ${
                  item.available
                    ? 'border-slate-200/85 hover:border-slate-300/80'
                    : 'border-rose-200/90'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="relative shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`w-16 h-16 rounded-2xl object-cover bg-slate-100 border border-slate-100 ${
                        !item.available ? 'grayscale opacity-55' : ''
                      }`}
                    />
                    {photoCount > 1 && (
                      <span className="absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-slate-800 text-white text-[9px] font-medium shadow-2xs">
                        {photoCount} foto
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-medium uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200/70 px-2 py-0.5 rounded-full">
                        {item.category}
                      </span>
                      {item.badge && (
                        <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/70 px-2 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-slate-900 text-sm truncate mt-1.5">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-normal line-clamp-1 mt-0.5">
                      {item.description}
                    </p>
                    <p className="text-sm font-semibold text-emerald-700 mt-1">
                      Rp {item.price.toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleStock(item)}
                    className={`flex-1 py-2 px-3 rounded-full text-xs font-medium border inline-flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer ${
                      item.available
                        ? 'bg-emerald-50 border-emerald-200/80 text-emerald-700 hover:bg-emerald-100/80'
                        : 'bg-rose-600 border-rose-600 text-white hover:bg-rose-700 shadow-2xs'
                    }`}
                  >
                    {item.available ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Stok Ready</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5 text-white shrink-0" />
                        <span>Stok Habis</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    aria-label={`Edit ${item.name}`}
                    title={`Edit ${item.name}`}
                    className="p-2 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200/80 text-amber-700 active:scale-95 transition cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5 text-amber-600" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    aria-label={`Hapus ${item.name}`}
                    title={`Hapus ${item.name}`}
                    className="p-2 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200/80 text-rose-600 active:scale-95 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}