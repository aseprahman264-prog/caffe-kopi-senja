'use client';

import React, { useState, useRef } from 'react';
import { PromoVoucher } from '@/context/CafeContext';
import {
  TicketPercent,
  Ticket,
  SlidersHorizontal,
  Percent,
  ShoppingBag,
  Image as ImageIcon,
  Tag,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  ImagePlus,
  UploadCloud,
  X,
} from 'lucide-react';

interface VouchersSettingsTabProps {
  vouchers: PromoVoucher[];
  setVouchers: React.Dispatch<React.SetStateAction<PromoVoucher[]>>;
}

function compressVoucherImage(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 900;
        const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } else {
          resolve('');
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function VouchersSettingsTab({
  vouchers,
  setVouchers,
}: VouchersSettingsTabProps) {
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountValue, setDiscountValue] = useState('10');
  const [minOrder, setMinOrder] = useState('30000');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const newImageInputRef = useRef<HTMLInputElement | null>(null);

  const handleNewImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const compressed = await compressVoucherImage(file);
    if (compressed) setImageUrl(compressed);
    e.target.value = '';
  };

  const handleExistingImageUpload = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const compressed = await compressVoucherImage(file);
    if (compressed) {
      setVouchers((prev) =>
        prev.map((v) => (v.id === id ? { ...v, imageUrl: compressed } : v))
      );
    }
    e.target.value = '';
  };

  const handleAddVoucher = () => {
    const cleanCode = code.trim().toUpperCase().replace(/\s+/g, '');
    if (!cleanCode) return;

    const val = Math.max(1, Number(discountValue) || 0);
    const min = Math.max(0, Number(minOrder) || 0);

    const newVoucher: PromoVoucher = {
      id: `v-${Date.now()}`,
      code: cleanCode,
      discountType,
      discountValue: discountType === 'percent' ? Math.min(100, val) : val,
      minOrder: min,
      active: true,
      description:
        description.trim() ||
        (discountType === 'percent'
          ? `Diskon ${Math.min(100, val)}% min. belanja Rp ${min.toLocaleString('id-ID')}`
          : `Potongan Rp ${val.toLocaleString('id-ID')} min. belanja Rp ${min.toLocaleString('id-ID')}`),
      imageUrl,
    };

    setVouchers((prev) => [
      newVoucher,
      ...prev.filter((v) => v.code.toUpperCase() !== cleanCode),
    ]);
    setCode('');
    setDescription('');
    setImageUrl('');
  };

  const toggleVoucherActive = (id: string) => {
    setVouchers((prev) =>
      prev.map((v) => (v.id === id ? { ...v, active: !v.active } : v))
    );
  };

  const removeVoucherImage = (id: string) => {
    setVouchers((prev) =>
      prev.map((v) => (v.id === id ? { ...v, imageUrl: '' } : v))
    );
  };

  const removeVoucher = (id: string) => {
    setVouchers((prev) => prev.filter((v) => v.id !== id));
  };

  return (
    <div className="space-y-5">
      {/* Form Tambah Voucher Baru */}
      <div className="p-4 sm:p-5 rounded-3xl bg-slate-50/90 border border-slate-200/80 space-y-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-emerald-50 border border-emerald-200/80 text-[#0D6E33] flex items-center justify-center shrink-0">
            <TicketPercent className="w-4 h-4" />
          </div>
          <h3 className="text-xs sm:text-sm font-semibold text-slate-800">
            Buat Kode Voucher Baru
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="text-[11px] font-medium text-slate-700 flex items-center gap-1.5 mb-1.5">
              <Ticket className="w-3.5 h-3.5 text-violet-600 shrink-0" />
              <span>Kode Voucher</span>
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Contoh: NGOPI20"
              className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-white text-xs font-semibold uppercase tracking-wider text-slate-900 focus:outline-none focus:border-[#1E8E3E]"
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-slate-700 flex items-center gap-1.5 mb-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>Jenis Potongan</span>
            </label>
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')}
              className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:border-[#1E8E3E]"
            >
              <option value="percent">Persentase (%)</option>
              <option value="fixed">Nominal Rupiah (Rp)</option>
            </select>
          </div>

          <div>
            <label className="text-[11px] font-medium text-slate-700 flex items-center gap-1.5 mb-1.5">
              <Percent className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>
                {discountType === 'percent' ? 'Besar Diskon (%)' : 'Nominal Potongan (Rp)'}
              </span>
            </label>
            <input
              type="number"
              min={1}
              max={discountType === 'percent' ? 100 : undefined}
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#1E8E3E]"
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-slate-700 flex items-center gap-1.5 mb-1.5">
              <ShoppingBag className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Minimal Belanja (Rp)</span>
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
              className="w-full px-3.5 py-2 rounded-2xl border border-slate-200 bg-white text-xs font-semibold text-slate-900 focus:outline-none focus:border-[#1E8E3E]"
            />
          </div>
        </div>

        {/* Upload Gambar Card Voucher (Opsional) */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-slate-700 flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span>Gambar Banner Card Voucher (Opsional — Tampil di Atas Kategori Menu)</span>
          </label>
          <input
            ref={newImageInputRef}
            type="file"
            accept="image/*"
            onChange={handleNewImageUpload}
            className="hidden"
          />

          {imageUrl ? (
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-white h-28 sm:h-32 max-w-md">
              <img
                src={imageUrl}
                alt="Preview Banner Voucher"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => newImageInputRef.current?.click()}
                  className="px-3 py-1 rounded-full bg-white/95 hover:bg-white text-slate-800 text-[11px] font-medium shadow-2xs cursor-pointer"
                >
                  Ganti Gambar
                </button>
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  aria-label="Hapus gambar"
                  className="w-6 h-6 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow-2xs cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => newImageInputRef.current?.click()}
              className="cursor-pointer rounded-3xl border-2 border-dashed border-slate-300 hover:border-[#1E8E3E] bg-white hover:bg-emerald-50/40 px-4 py-3 flex items-center gap-3 transition max-w-md"
            >
              <div className="w-9 h-9 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-500 flex items-center justify-center shrink-0">
                <ImagePlus className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800">
                  Upload Gambar Card Voucher
                </p>
                <p className="text-[11px] font-normal text-slate-400">
                  Rasio landscape (misal 16:7) &bull; JPG / PNG
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Keterangan singkat promo (opsional, misal: Promo Akhir Pekan)"
            className="flex-1 px-4 py-2 rounded-full border border-slate-200 bg-white text-xs font-normal text-slate-800 focus:outline-none focus:border-[#1E8E3E]"
          />
          <button
            type="button"
            onClick={handleAddVoucher}
            disabled={!code.trim()}
            className="px-5 py-2 rounded-full bg-[#1E8E3E] hover:bg-[#167330] disabled:bg-slate-300 text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Tambah Voucher</span>
          </button>
        </div>
      </div>

      {/* Daftar Voucher Tersimpan */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-emerald-50 border border-emerald-200/80 text-[#0D6E33] flex items-center justify-center shrink-0">
            <Tag className="w-3.5 h-3.5" />
          </div>
          <h4 className="text-xs font-semibold text-slate-800">
            Daftar Kode Voucher ({vouchers.length})
          </h4>
        </div>

        {vouchers.length === 0 ? (
          <div className="p-6 rounded-3xl border border-dashed border-slate-200 text-center text-xs font-normal text-slate-400">
            Belum ada kode voucher. Tambahkan kode promo pertama di atas, lalu klik Simpan Pengaturan.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {vouchers.map((v) => (
              <div
                key={v.id}
                className={`rounded-3xl border overflow-hidden flex flex-col justify-between transition ${
                  v.active
                    ? 'bg-white border-emerald-200/90 shadow-2xs'
                    : 'bg-slate-50 border-slate-200/70 opacity-65'
                }`}
              >
                {/* Preview Gambar Banner Voucher Jika Ada */}
                {v.imageUrl && (
                  <div className="relative h-28 bg-slate-100 border-b border-slate-100">
                    <img
                      src={v.imageUrl}
                      alt={v.code}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeVoucherImage(v.id)}
                      title="Hapus Gambar Voucher"
                      className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-slate-950/75 hover:bg-rose-600 text-white text-[10px] font-medium inline-flex items-center gap-1 transition cursor-pointer"
                    >
                      <X className="w-3 h-3" /> Hapus Gambar
                    </button>
                  </div>
                )}

                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-[#0D6E33] text-xs font-semibold tracking-wider">
                        {v.code}
                      </span>
                      <span className="text-xs font-semibold text-slate-800">
                        {v.discountType === 'percent'
                          ? `Diskon ${v.discountValue}%`
                          : `Potongan Rp ${v.discountValue.toLocaleString('id-ID')}`}
                      </span>
                    </div>
                    <p className="text-[11px] font-normal text-slate-500 truncate">
                      {v.description ||
                        `Min. belanja Rp ${(v.minOrder || 0).toLocaleString('id-ID')}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <label
                      title={v.imageUrl ? 'Ganti Gambar Card' : 'Upload Gambar Card'}
                      className="p-2 rounded-full bg-sky-50 hover:bg-sky-100 border border-sky-200/70 text-sky-600 transition cursor-pointer"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleExistingImageUpload(v.id, e)}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => toggleVoucherActive(v.id)}
                      title={v.active ? 'Nonaktifkan Voucher' : 'Aktifkan Voucher'}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 border cursor-pointer transition ${
                        v.active
                          ? 'bg-emerald-50 border-emerald-200/80 text-emerald-700'
                          : 'bg-slate-100 border-slate-200 text-slate-500'
                      }`}
                    >
                      {v.active ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Aktif
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Nonaktif
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => removeVoucher(v.id)}
                      title="Hapus Voucher"
                      className="p-2 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200/70 text-rose-600 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}