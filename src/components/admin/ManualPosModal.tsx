'use client';

import React, { useState, useMemo } from 'react';
import { useCafe } from '@/context/CafeContext';
import { CartItem, MenuItem } from '@/types/cafe';
import {
  X,
  Plus,
  Minus,
  ShoppingBag,
  Search,
  TicketPercent,
  CheckCircle2,
  User,
  Hash,
} from 'lucide-react';

interface ManualPosModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ManualPosModal({ isOpen, onClose }: ManualPosModalProps) {
  const { menus, settings, placeManualOrder, validateVoucher } = useCafe();
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('TAKEAWAY');
  const [paymentMethod, setPaymentMethod] = useState<'Kasir' | 'QRIS'>('Kasir');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [posCart, setPosCart] = useState<CartItem[]>([]);
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucherCode, setAppliedVoucherCode] = useState<string | undefined>(undefined);
  const [voucherFeedback, setVoucherFeedback] = useState<{
    valid: boolean;
    message: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableMenus = useMemo(() => {
    return menus.filter((m) => {
      if (!m.available) return false;
      const matchCat = selectedCategory === 'ALL' || m.category === selectedCategory;
      const matchSearch =
        !searchQuery.trim() ||
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [menus, selectedCategory, searchQuery]);

  const subtotal = useMemo(() => {
    return posCart.reduce((sum, item) => sum + (item.menu.price + item.addonPrice) * item.qty, 0);
  }, [posCart]);

  const discountInfo = useMemo(() => {
    if (!appliedVoucherCode) return { discountAmount: 0 };
    const res = validateVoucher(appliedVoucherCode, subtotal);
    return { discountAmount: res.valid ? res.discountAmount : 0 };
  }, [appliedVoucherCode, subtotal, validateVoucher]);

  const grandTotal = Math.max(0, subtotal - discountInfo.discountAmount);

  if (!isOpen) return null;

  const handleAddItem = (menu: MenuItem) => {
    setPosCart((prev) => {
      const existingIdx = prev.findIndex((i) => i.menu.id === menu.id && i.addonPrice === 0);
      if (existingIdx > -1) {
        const copy = [...prev];
        copy[existingIdx] = { ...copy[existingIdx], qty: copy[existingIdx].qty + 1 };
        return copy;
      }
      const newItem: CartItem = {
        cartId: Math.random().toString(36).substring(2, 9),
        menu,
        qty: 1,
        addons: [],
        addonPrice: 0,
        notes: '',
      };
      return [...prev, newItem];
    });
  };

  const handleUpdateQty = (cartId: string, delta: number) => {
    setPosCart((prev) =>
      prev
        .map((item) => (item.cartId === cartId ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleApplyVoucher = () => {
    const res = validateVoucher(voucherInput, subtotal);
    setVoucherFeedback({ valid: res.valid, message: res.message });
    if (res.valid && res.voucher) {
      setAppliedVoucherCode(res.voucher.code);
    } else {
      setAppliedVoucherCode(undefined);
    }
  };

  const handleSubmitOrder = async () => {
    if (posCart.length === 0 || isSubmitting) return;
    setIsSubmitting(true);
    try {
      await placeManualOrder({
        customerName: customerName.trim() || 'Pelanggan Walk-In',
        tableNumber,
        items: posCart,
        paymentMethod,
        voucherCode: appliedVoucherCode,
      });
      setPosCart([]);
      setCustomerName('');
      setTableNumber('TAKEAWAY');
      setVoucherInput('');
      setAppliedVoucherCode(undefined);
      setVoucherFeedback(null);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const tableOptions = Array.from({ length: settings.tableCount || 15 }, (_, idx) =>
    String(idx + 1).padStart(2, '0')
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white w-full max-w-5xl max-h-[92vh] rounded-3xl shadow-2xl border border-slate-200/90 flex flex-col overflow-hidden">
        {/* Header Modal */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-[#0D6E33] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                Kasir Walk-In / Pesanan Manual
              </h2>
              <p className="text-xs font-normal text-slate-500">
                Input pesanan langsung dari kasir untuk Takeaway maupun Dine-In
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal kasir"
            className="w-9 h-9 rounded-full bg-white border border-slate-200/90 text-slate-500 hover:text-slate-800 hover:bg-slate-100 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body 2 Kolom */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto">
          {/* Kolom Kiri: Daftar Menu */}
          <div className="lg:col-span-7 p-4 sm:p-5 border-b lg:border-b-0 lg:border-r border-slate-100 space-y-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari menu kopi, snack, makanan..."
                  className="w-full pl-10 pr-4 py-2 rounded-full border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#1E8E3E]"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3.5 py-2 rounded-full border border-slate-200 text-xs font-medium text-slate-700 bg-white focus:outline-none focus:border-[#1E8E3E]"
              >
                <option value="ALL">Semua Kategori</option>
                {settings.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[52vh] overflow-y-auto pr-1">
              {availableMenus.map((menu) => (
                <button
                  key={menu.id}
                  type="button"
                  onClick={() => handleAddItem(menu)}
                  className="text-left p-2.5 rounded-2xl border border-slate-200/90 hover:border-[#1E8E3E] hover:bg-emerald-50/40 transition flex flex-col justify-between gap-2 cursor-pointer"
                >
                  <div>
                    <img
                      src={menu.image}
                      alt={menu.name}
                      className="w-full h-20 object-cover rounded-xl mb-2 bg-slate-100"
                    />
                    <p className="text-xs font-semibold text-slate-800 line-clamp-2">{menu.name}</p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-semibold text-[#0D6E33]">
                      Rp {menu.price.toLocaleString('id-ID')}
                    </span>
                    <span className="w-6 h-6 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#0D6E33] flex items-center justify-center">
                      <Plus className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Kolom Kanan: Detail Pelanggan & Keranjang Kasir */}
          <div className="lg:col-span-5 p-4 sm:p-5 flex flex-col justify-between bg-slate-50/50 space-y-4">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[11px] font-medium text-slate-600 flex items-center gap-1 mb-1">
                    <User className="w-3.5 h-3.5 text-sky-600" /> Nama Pelanggan
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Budi"
                    className="w-full px-3 py-2 rounded-2xl border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1E8E3E]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-600 flex items-center gap-1 mb-1">
                    <Hash className="w-3.5 h-3.5 text-amber-600" /> Tipe / Meja
                  </label>
                  <select
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-2xl border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1E8E3E]"
                  >
                    <option value="TAKEAWAY">Takeaway (Bungkus)</option>
                    {tableOptions.map((num) => (
                      <option key={num} value={num}>
                        Meja {num}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Keranjang Item */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-3 space-y-2 max-h-48 overflow-y-auto">
                {posCart.length === 0 ? (
                  <p className="text-xs font-normal text-slate-400 text-center py-6">
                    Klik menu di sebelah kiri untuk menambahkan item
                  </p>
                ) : (
                  posCart.map((item) => (
                    <div
                      key={item.cartId}
                      className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 last:border-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-800 truncate">
                          {item.menu.name}
                        </p>
                        <p className="text-[11px] font-normal text-slate-500">
                          Rp {(item.menu.price * item.qty).toLocaleString('id-ID')}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.cartId, -1)}
                          className="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-semibold w-5 text-center text-slate-900">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.cartId, 1)}
                          className="w-6 h-6 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 text-[#0D6E33] flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Input Kode Voucher */}
              <div className="space-y-1.5">
                <div className="flex gap-1.5">
                  <div className="relative flex-1">
                    <TicketPercent className="w-3.5 h-3.5 text-violet-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={voucherInput}
                      onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                      placeholder="Kode Voucher (opsional)"
                      className="w-full pl-9 pr-3 py-2 rounded-full border border-slate-200 bg-white text-xs font-medium uppercase focus:outline-none focus:border-[#1E8E3E]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyVoucher}
                    className="px-4 py-2 rounded-full bg-slate-800 hover:bg-slate-900 text-white text-xs font-medium cursor-pointer"
                  >
                    Pakai
                  </button>
                </div>
                {voucherFeedback && (
                  <p
                    className={`text-[11px] font-medium ${
                      voucherFeedback.valid ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {voucherFeedback.message}
                  </p>
                )}
              </div>

              {/* Metode Pembayaran */}
              <div className="grid grid-cols-2 gap-2">
                {(['Kasir', 'QRIS'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                      paymentMethod === method
                        ? 'bg-[#1E8E3E] text-white border-[#1E8E3E] shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Bayar {method}
                  </button>
                ))}
              </div>
            </div>

            {/* Ringkasan & Tombol Submit */}
            <div className="pt-3 border-t border-slate-200/80 space-y-2.5">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-500 font-normal">
                  <span>Subtotal</span>
                  <span>Rp {subtotal.toLocaleString('id-ID')}</span>
                </div>
                {discountInfo.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Diskon ({appliedVoucherCode})</span>
                    <span>-Rp {discountInfo.discountAmount.toLocaleString('id-ID')}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-semibold text-slate-900 pt-1">
                  <span>Total Bayar</span>
                  <span className="text-[#0D6E33]">Rp {grandTotal.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={posCart.length === 0 || isSubmitting}
                onClick={handleSubmitOrder}
                className="w-full py-2.5 rounded-full bg-[#1E8E3E] hover:bg-[#167330] disabled:bg-slate-300 text-white text-xs sm:text-sm font-medium flex items-center justify-center gap-2 shadow-2xs active:scale-95 transition cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? 'Memproses...' : 'Kirim Pesanan ke Antrean'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}