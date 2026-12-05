'use client';

import React, { useState, useMemo, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useCafe } from '@/context/CafeContext';
import { Order } from '@/types/cafe';
import ThermalReceiptModal from '@/components/admin/ThermalReceiptModal';
import {
  ShoppingCart,
  Coffee,
  Users,
  Star,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  PieChart,
  FileText,
  Printer,
  ChefHat,
  BellRing,
  CheckCircle2,
} from 'lucide-react';

function formatShortAxis(amount: number) {
  if (amount <= 0) return '0';
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)}K`;
  }
  return `${amount}`;
}

function getLocalDateKey(dateObj: Date) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const emptySubscribe = () => () => {};

function useClientTodayKey() {
  return useSyncExternalStore(
    emptySubscribe,
    () => getLocalDateKey(new Date()),
    () => ''
  );
}

function buildSmoothSvgPath(points: Array<{ x: number; y: number }>) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cpx1 = p0.x + (p1.x - p0.x) * 0.45;
    const cpy1 = p0.y;
    const cpx2 = p0.x + (p1.x - p0.x) * 0.55;
    const cpy2 = p1.y;
    path += ` C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${p1.x} ${p1.y}`;
  }
  return path;
}

function extractCategoryLabel(raw: unknown): string {
  if (typeof raw === 'string') return raw.trim();
  if (raw && typeof raw === 'object') {
    const obj = raw as { name?: unknown; label?: unknown; title?: unknown };
    if (typeof obj.name === 'string') return obj.name.trim();
    if (typeof obj.label === 'string') return obj.label.trim();
    if (typeof obj.title === 'string') return obj.title.trim();
  }
  return '';
}

function getOrderTimestamp(order: Order, fallbackIdx: number): number {
  const rawObj = order as unknown as {
    createdAt?: string | number;
    timestamp?: string | number;
    orderDate?: string;
    orderTime?: string;
  };

  if (typeof rawObj.timestamp === 'number') return rawObj.timestamp;
  if (typeof rawObj.createdAt === 'number') return rawObj.createdAt;
  if (typeof rawObj.createdAt === 'string') {
    const parsed = Date.parse(rawObj.createdAt);
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (rawObj.orderDate) {
    const iso = rawObj.orderTime
      ? `${rawObj.orderDate}T${rawObj.orderTime}`
      : `${rawObj.orderDate}T00:00:00`;
    const parsed = Date.parse(iso);
    if (!Number.isNaN(parsed)) return parsed + fallbackIdx;
  }
  return fallbackIdx;
}

type RangeFilter = '7d' | '30d' | '90d';

interface CategorySegment {
  name: string;
  count: number;
  pct: number;
  dashLen: number;
  dashOffset: number;
  stroke: string;
  dotClass: string;
}

const CATEGORY_PALETTE = [
  { stroke: '#16A34A', dotClass: 'bg-green-600' },
  { stroke: '#FACC15', dotClass: 'bg-yellow-400' },
  { stroke: '#38BDF8', dotClass: 'bg-sky-400' },
  { stroke: '#FB923C', dotClass: 'bg-orange-400' },
  { stroke: '#A855F7', dotClass: 'bg-purple-500' },
  { stroke: '#A3E635', dotClass: 'bg-lime-400' },
];

export default function AdminDashboardOverviewPage() {
  const cafeContext = useCafe();
  const { menus, orders, updateOrderStatus } = cafeContext;
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [rangeFilter, setRangeFilter] = useState<RangeFilter>('7d');
  const [selectedPointIdx, setSelectedPointIdx] = useState<number>(6);
  const clientTodayKey = useClientTodayKey();

  const activeOrders = orders.filter((o) => o.status !== 'completed');
  const totalSales = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  const totalTransactions = orders.length;
  const averageOrder = totalTransactions > 0 ? Math.round(totalSales / totalTransactions) : 0;

  // Data Grafik Penjualan (7 Hari / 30 Hari / 90 Hari)
  const salesChart = useMemo(() => {
    if (!clientTodayKey) {
      return { buckets: [], maxVal: 1_000_000, points: [], linePath: '', areaPath: '', yTicks: [] };
    }

    const [y, m, d] = clientTodayKey.split('-').map(Number);
    const baseToday = new Date(y, m - 1, d);
    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    const stepDays = rangeFilter === '7d' ? 1 : rangeFilter === '30d' ? 5 : 15;

    const buckets = Array.from({ length: 7 }, (_, idx) => {
      const endOffset = (6 - idx) * stepDays;
      const endDate = new Date(baseToday);
      endDate.setDate(baseToday.getDate() - endOffset);

      const startDate = new Date(endDate);
      startDate.setDate(endDate.getDate() - (stepDays - 1));

      const endKey = getLocalDateKey(endDate);
      const startKey = getLocalDateKey(startDate);

      const shortLabel =
        rangeFilter === '7d'
          ? idx === 6
            ? 'Hari Ini'
            : dayNames[endDate.getDay()]
          : `${endDate.getDate()} ${monthNames[endDate.getMonth()]}`;

      const fullDateLabel = `${dayNames[endDate.getDay()]}, ${endDate.getDate()} ${monthNames[endDate.getMonth()]}`;

      return {
        key: endKey,
        startKey,
        endKey,
        shortLabel,
        fullDateLabel,
        revenue: 0,
        count: 0,
        isCurrent: idx === 6,
      };
    });

    orders.forEach((order) => {
      const targetKey = order.orderDate || clientTodayKey;
      const matched = buckets.find((b) => targetKey >= b.startKey && targetKey <= b.endKey);
      if (matched) {
        matched.revenue += order.totalPrice;
        matched.count += 1;
      }
    });

    const rawMax = Math.max(...buckets.map((b) => b.revenue), 0);
    const maxVal = rawMax > 0 ? Math.ceil(rawMax / 250_000) * 250_000 : 1_000_000;

    const startX = 58;
    const endX = 605;
    const topY = 44;
    const bottomY = 162;
    const stepX = (endX - startX) / (buckets.length - 1);

    const points = buckets.map((bucket, idx) => {
      const x = startX + idx * stepX;
      const ratio = bucket.revenue > 0 ? bucket.revenue / maxVal : 0;
      const yCoord = bottomY - ratio * (bottomY - topY);
      return { x, y: yCoord };
    });

    const linePath = buildSmoothSvgPath(points);
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x} ${bottomY} L ${points[0].x} ${bottomY} Z`
        : '';

    const yTicks = [
      { value: maxVal, y: topY },
      { value: Math.round(maxVal * 0.75), y: topY + (bottomY - topY) * 0.25 },
      { value: Math.round(maxVal * 0.5), y: topY + (bottomY - topY) * 0.5 },
      { value: Math.round(maxVal * 0.25), y: topY + (bottomY - topY) * 0.75 },
      { value: 0, y: bottomY },
    ];

    return { buckets, maxVal, points, linePath, areaPath, yTicks };
  }, [orders, clientTodayKey, rangeFilter]);

  const activeIdx = Math.min(selectedPointIdx, Math.max(salesChart.buckets.length - 1, 0));
  const activeBucket = salesChart.buckets[activeIdx];
  const activePoint = salesChart.points[activeIdx];

  const growthPercentage = useMemo(() => {
    if (salesChart.buckets.length < 2) return 0;
    const todayVal = salesChart.buckets[salesChart.buckets.length - 1]?.revenue || 0;
    const prevVal = salesChart.buckets[salesChart.buckets.length - 2]?.revenue || 0;
    if (prevVal <= 0) return todayVal > 0 ? 12.5 : 0;
    return Number((((todayVal - prevVal) / prevVal) * 100).toFixed(1));
  }, [salesChart.buckets]);

  // Sinkron penuh dengan Master Kategori Admin
  const categoryBreakdown = useMemo(() => {
    const ctxObj = cafeContext as unknown as {
      categories?: unknown[];
      settings?: { categories?: unknown[] };
    };

    const rawCategories: unknown[] = Array.isArray(ctxObj.categories)
      ? ctxObj.categories
      : Array.isArray(ctxObj.settings?.categories)
      ? ctxObj.settings.categories
      : [];

    const masterCategories = rawCategories
      .map(extractCategoryLabel)
      .filter((c) => c.length > 0 && c.toLowerCase() !== 'semua');

    const effectiveCategories =
      masterCategories.length > 0
        ? Array.from(new Set(masterCategories))
        : Array.from(
            new Set(
              menus
                .map((m) => extractCategoryLabel(m.category))
                .filter((c) => c.length > 0 && c.toLowerCase() !== 'semua')
            )
          );

    const qtyByCategory = new Map<string, number>();
    effectiveCategories.forEach((cat) => qtyByCategory.set(cat, 0));

    orders.forEach((order) => {
      order.items.forEach((item) => {
        const catName = extractCategoryLabel(item.menu.category);
        const matchedKey = Array.from(qtyByCategory.keys()).find(
          (k) => k.toLowerCase() === catName.toLowerCase()
        );
        if (matchedKey) {
          qtyByCategory.set(matchedKey, (qtyByCategory.get(matchedKey) || 0) + item.qty);
        }
      });
    });

    const entries = Array.from(qtyByCategory.entries());
    const totalSoldQty = entries.reduce((sum, [, val]) => sum + val, 0);

    const radius = 44;
    const circumference = 2 * Math.PI * radius;

    const rawPcts = entries.map(([, count]) =>
      totalSoldQty > 0 ? (count / totalSoldQty) * 100 : 0
    );
    const flooredPcts = rawPcts.map((p) => Math.floor(p));
    let remainder = totalSoldQty > 0 ? 100 - flooredPcts.reduce((a, b) => a + b, 0) : 0;

    if (remainder > 0 && entries.length > 0) {
      const orderByFraction = rawPcts
        .map((val, idx) => ({ idx, frac: val - Math.floor(val) }))
        .sort((a, b) => b.frac - a.frac);

      for (let i = 0; i < orderByFraction.length && remainder > 0; i++) {
        if (entries[orderByFraction[i].idx][1] > 0) {
          flooredPcts[orderByFraction[i].idx] += 1;
          remainder -= 1;
        }
      }
    }

    const { segments } = entries.reduce<{
      segments: CategorySegment[];
      accLen: number;
    }>(
      (state, [name, count], idx) => {
        const pct = flooredPcts[idx] ?? 0;
        const dashLen = (pct / 100) * circumference;
        const dashOffset = -state.accLen;
        const color = CATEGORY_PALETTE[idx % CATEGORY_PALETTE.length];

        return {
          segments: [
            ...state.segments,
            {
              name,
              count,
              pct,
              dashLen,
              dashOffset,
              stroke: color.stroke,
              dotClass: color.dotClass,
            },
          ],
          accLen: state.accLen + dashLen,
        };
      },
      { segments: [], accLen: 0 }
    );

    const topCategory =
      [...segments].sort((a, b) => b.pct - a.pct)[0] || {
        name: effectiveCategories[0] || 'Kategori',
        pct: 0,
      };

    return {
      segments,
      topCategory,
      radius,
      circumference,
      hasOrderData: totalSoldQty > 0,
    };
  }, [cafeContext, menus, orders]);

  // Hanya transaksi terbaru hari ini (atau yang sedang aktif), diurutkan dari paling baru
  const recentTransactions = useMemo(() => {
    const filtered = orders.filter((order) => {
      if (!clientTodayKey) return true;
      const isToday = !order.orderDate || order.orderDate === clientTodayKey;
      const isStillActive = order.status !== 'completed';
      return isToday || isStillActive;
    });

    return filtered
      .map((order, idx) => ({
        order,
        ts: getOrderTimestamp(order, idx),
      }))
      .sort((a, b) => b.ts - a.ts)
      .slice(0, 5)
      .map((entry) => entry.order);
  }, [orders, clientTodayKey]);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* BARIS 1: 4 KARTU STATISTIK */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-green-600 text-white p-4 sm:p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/15 border border-white/15 flex items-center justify-center shrink-0">
              <ShoppingCart className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] sm:text-xs font-medium text-emerald-100">
                Total Penjualan
              </p>
              <p className="text-base sm:text-xl font-semibold tracking-tight mt-0.5 truncate">
                Rp {totalSales.toLocaleString('id-ID')}
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-200">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  {growthPercentage >= 0 ? `+${growthPercentage}%` : `${growthPercentage}%`}
                </span>
                <svg viewBox="0 0 64 22" className="w-14 h-5 overflow-visible">
                  <path
                    d="M2 18 Q 16 16, 24 11 T 44 13 T 62 4"
                    fill="none"
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white border border-slate-200/80 p-4 sm:p-5 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-amber-50 border border-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Coffee className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] sm:text-xs font-medium text-slate-500">
                Jumlah Transaksi
              </p>
              <p className="text-base sm:text-xl font-semibold text-slate-900 tracking-tight mt-0.5">
                {totalTransactions}
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-600">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  {menus.filter((m) => m.available).length}/{menus.length} menu
                </span>
                <svg viewBox="0 0 64 22" className="w-14 h-5 overflow-visible">
                  <path
                    d="M2 17 Q 15 10, 26 14 T 46 8 T 62 5"
                    fill="none"
                    stroke="#16A34A"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-emerald-50/75 border border-emerald-200/70 p-4 sm:p-5 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-emerald-600/15 text-emerald-800 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] sm:text-xs font-medium text-emerald-900/75">
                Antrean Aktif
              </p>
              <p className="text-base sm:text-xl font-semibold text-slate-900 tracking-tight mt-0.5">
                {activeOrders.length} Meja
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-700">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  Berjalan
                </span>
                <svg viewBox="0 0 64 22" className="w-14 h-5 overflow-visible">
                  <path
                    d="M2 16 Q 16 18, 28 11 T 46 12 T 62 4"
                    fill="none"
                    stroke="#15803D"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-amber-50/45 border border-amber-200/60 p-4 sm:p-5 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-amber-100/80 text-amber-500 flex items-center justify-center shrink-0">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] sm:text-xs font-medium text-slate-600">
                Rata-rata Order
              </p>
              <p className="text-base sm:text-xl font-semibold text-slate-900 tracking-tight mt-0.5 truncate">
                Rp {averageOrder.toLocaleString('id-ID')}
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-emerald-600">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  Per struk
                </span>
                <svg viewBox="0 0 64 22" className="w-14 h-5 overflow-visible">
                  <path
                    d="M2 19 Q 18 14, 28 15 T 48 9 T 62 5"
                    fill="none"
                    stroke="#16A34A"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BARIS 2: GRAFIK PENJUALAN (KIRI) & DONUT PENJUALAN PER KATEGORI (KANAN) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
        <div className="lg:col-span-8 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-4 sm:p-6 flex flex-col justify-between space-y-3 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                Grafik Penjualan
              </h2>
            </div>

            <div className="inline-flex items-center p-1 rounded-full bg-slate-100/90 border border-slate-200/70">
              {(
                [
                  { id: '7d', label: '7 Hari' },
                  { id: '30d', label: '30 Hari' },
                  { id: '90d', label: '90 Hari' },
                ] as const
              ).map((tab) => {
                const isActive = rangeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setRangeFilter(tab.id);
                      setSelectedPointIdx(6);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                      isActive
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {salesChart.buckets.length > 0 && (
            <div className="w-full pt-1">
              <svg
                viewBox="0 0 640 192"
                className="w-full h-48 sm:h-52 overflow-visible"
                role="img"
                aria-label="Grafik Penjualan Kafe"
              >
                <defs>
                  <linearGradient id="alamSundaArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#16A34A" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#16A34A" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {salesChart.yTicks.map((tick) => (
                  <g key={tick.y}>
                    <text
                      x="44"
                      y={tick.y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-medium"
                    >
                      {formatShortAxis(tick.value)}
                    </text>
                    <line
                      x1="54"
                      y1={tick.y}
                      x2="612"
                      y2={tick.y}
                      stroke="#F1F5F9"
                      strokeWidth="1.2"
                    />
                  </g>
                ))}

                <path d={salesChart.areaPath} fill="url(#alamSundaArea)" />

                <path
                  d={salesChart.linePath}
                  fill="none"
                  stroke="#16A34A"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />

                {salesChart.buckets.map((bucket, idx) => {
                  const pt = salesChart.points[idx];
                  if (!pt) return null;
                  const isSelected = idx === activeIdx;

                  return (
                    <g
                      key={bucket.key}
                      onMouseEnter={() => setSelectedPointIdx(idx)}
                      onClick={() => setSelectedPointIdx(idx)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={pt.x - 36}
                        y={20}
                        width={72}
                        height={155}
                        fill="transparent"
                      />

                      {isSelected && (
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="9"
                          fill="#16A34A"
                          fillOpacity="0.16"
                        />
                      )}

                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSelected ? '5.2' : '4'}
                        fill="#16A34A"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />

                      <text
                        x={pt.x}
                        y={182}
                        textAnchor="middle"
                        className={
                          isSelected
                            ? 'fill-emerald-800 text-[11px] font-semibold'
                            : 'fill-slate-500 text-[10px] font-medium'
                        }
                      >
                        {bucket.shortLabel}
                      </text>
                    </g>
                  );
                })}

                {activeBucket && activePoint && (
                  <g
                    transform={`translate(${Math.min(
                      Math.max(activePoint.x - 56, 56),
                      496
                    )}, ${Math.max(activePoint.y - 44, 2)})`}
                  >
                    <rect
                      x="0"
                      y="0"
                      width="112"
                      height="34"
                      rx="8"
                      fill="#14532D"
                    />
                    <polygon points="50,34 62,34 56,40" fill="#14532D" />
                    <text
                      x="56"
                      y="14"
                      textAnchor="middle"
                      className="fill-white text-[10.5px] font-semibold"
                    >
                      Rp {activeBucket.revenue.toLocaleString('id-ID')}
                    </text>
                    <text
                      x="56"
                      y="26"
                      textAnchor="middle"
                      className="fill-emerald-200 text-[9px]"
                    >
                      {activeBucket.fullDateLabel}
                    </text>
                  </g>
                )}
              </svg>
            </div>
          )}
        </div>

        {/* Kanan: Donut Chart Sinkron Kategori Admin */}
        <div className="lg:col-span-4 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-4 sm:p-6 flex flex-col justify-between space-y-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <PieChart className="w-4 h-4" />
              </div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
                Penjualan per Kategori
              </h2>
            </div>

            <Link
              href="/admin/menus"
              className="no-underline text-[11px] font-medium text-emerald-700 hover:text-emerald-800 shrink-0"
            >
              Kelola
            </Link>
          </div>

          <div className="flex items-center justify-between gap-4 my-auto py-2">
            <div className="relative w-32 h-32 sm:w-36 sm:h-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 116 116" className="w-full h-full -rotate-90">
                <circle
                  cx="58"
                  cy="58"
                  r={categoryBreakdown.radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="15"
                />
                {categoryBreakdown.hasOrderData &&
                  categoryBreakdown.segments.map((seg) => (
                    <circle
                      key={seg.name}
                      cx="58"
                      cy="58"
                      r={categoryBreakdown.radius}
                      fill="none"
                      stroke={seg.stroke}
                      strokeWidth="15"
                      strokeDasharray={`${seg.dashLen} ${categoryBreakdown.circumference}`}
                      strokeDashoffset={seg.dashOffset}
                    />
                  ))}
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
                <span className="text-lg sm:text-xl font-semibold text-slate-900 leading-none">
                  {categoryBreakdown.topCategory.pct}%
                </span>
                <span className="text-[10px] sm:text-[11px] text-slate-500 mt-1 truncate max-w-full">
                  {categoryBreakdown.topCategory.name}
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 space-y-2.5 max-h-40 overflow-y-auto pr-1">
              {categoryBreakdown.segments.map((seg) => (
                <div key={seg.name} className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-2 text-slate-700 font-medium min-w-0">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${seg.dotClass}`} />
                    <span className="truncate">{seg.name}</span>
                  </span>
                  <span className="font-semibold text-slate-900 shrink-0">{seg.pct}%</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-slate-400">
            Sinkron otomatis dengan daftar kategori menu Admin
          </p>
        </div>
      </div>

      {/* BARIS 3: PESANAN MASUK / TRANSAKSI TERBARU (TANPA #TRX001) & KARTU PROMO SEJAJAR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
        <div className="lg:col-span-8 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 p-4 sm:p-6 flex flex-col space-y-3.5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                Transaksi Terbaru
              </h2>
            </div>

            <Link
              href="/admin/orders"
              className="no-underline text-xs font-medium text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1 transition"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="py-10 text-center rounded-2xl bg-slate-50/70 border border-dashed border-slate-200">
              <p className="text-xs sm:text-sm font-medium text-slate-600">
                Belum ada pesanan masuk hari ini
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Pesanan terbaru dari pelanggan akan langsung muncul di sini.
              </p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/90 text-slate-500 text-[11px] font-medium border-y border-slate-100">
                    <th className="py-2.5 px-2.5 rounded-l-xl whitespace-nowrap">Meja</th>
                    <th className="py-2.5 px-2.5 whitespace-nowrap">Pelanggan</th>
                    <th className="py-2.5 px-2.5">Menu</th>
                    <th className="py-2.5 px-2.5 whitespace-nowrap">Total</th>
                    <th className="py-2.5 px-2.5 text-center whitespace-nowrap">Metode</th>
                    <th className="py-2.5 px-2.5 rounded-r-xl text-right whitespace-nowrap">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {recentTransactions.map((order) => {
                    const menuSummary = order.items
                      .map((i) => `${i.qty}x ${i.menu.name}`)
                      .join(', ');

                    return (
                      <tr key={order.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-2.5 px-2.5 font-semibold text-emerald-800 whitespace-nowrap">
                          #{order.tableNumber}
                        </td>
                        <td className="py-2.5 px-2.5 font-medium text-slate-800 whitespace-nowrap max-w-28 truncate">
                          {order.customerName}
                        </td>
                        <td className="py-2.5 px-2.5 text-slate-600 max-w-40 truncate">
                          {menuSummary}
                        </td>
                        <td className="py-2.5 px-2.5 font-semibold text-slate-900 whitespace-nowrap">
                          Rp {order.totalPrice.toLocaleString('id-ID')}
                        </td>
                        <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              order.paymentMethod === 'QRIS'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                                : 'bg-sky-50 text-sky-700 border border-sky-200/70'
                            }`}
                          >
                            {order.paymentMethod === 'QRIS' ? 'QRIS' : 'Tunai'}
                          </span>
                        </td>
                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setReceiptOrder(order)}
                              aria-label="Cetak Struk"
                              className="p-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200/80 text-slate-700 transition cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>

                            {order.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(order.id, 'preparing')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-medium inline-flex items-center gap-1 transition cursor-pointer"
                              >
                                <ChefHat className="w-3 h-3" />
                                <span>Proses</span>
                              </button>
                            )}

                            {order.status === 'preparing' && (
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(order.id, 'ready')}
                                className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-medium inline-flex items-center gap-1 transition cursor-pointer"
                              >
                                <BellRing className="w-3 h-3" />
                                <span>Antar</span>
                              </button>
                            )}

                            {order.status === 'ready' && (
                              <button
                                type="button"
                                onClick={() => updateOrderStatus(order.id, 'completed')}
                                className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-[11px] font-medium inline-flex items-center gap-1 transition cursor-pointer"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Selesai</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Kanan: Kartu Sorotan Pertumbuhan Penjualan dengan Ilustrasi Cangkir Kopi */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-700 to-lime-500 text-white p-5 sm:p-6 flex flex-col justify-between shadow-xs min-h-56">
          <div className="w-40 h-40 rounded-full bg-lime-300/25 blur-2xl absolute -right-8 -bottom-8 pointer-events-none" />
          <div className="w-28 h-28 rounded-full bg-emerald-400/20 blur-xl absolute top-6 right-12 pointer-events-none" />

          <div className="relative z-10 max-w-[65%]">
            <h3 className="text-xl sm:text-2xl font-semibold leading-tight tracking-tight">
              Penjualan
              <br />
              Meningkat!
            </h3>
          </div>

          <svg
            viewBox="0 0 170 150"
            className="w-36 h-32 sm:w-40 sm:h-36 absolute right-2 bottom-1 pointer-events-none select-none"
            aria-hidden="true"
          >
            <path
              d="M16 68 Q 48 54, 72 22"
              fill="none"
              stroke="#A3E635"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <polygon points="62,16 82,14 78,34" fill="#A3E635" />

            <line x1="138" y1="18" x2="144" y2="8" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="148" y1="26" x2="158" y2="20" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="150" y1="38" x2="161" y2="37" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />

            <ellipse cx="106" cy="126" rx="48" ry="12" fill="#B45309" />
            <ellipse cx="106" cy="123" rx="48" ry="11" fill="#D97706" />

            <path d="M52 108 C 34 98, 34 80, 56 84 C 66 86, 66 102, 52 108 Z" fill="#4D7C0F" />
            <path d="M62 114 C 44 112, 42 96, 62 94 C 72 93, 74 108, 62 114 Z" fill="#84CC16" />

            <path
              d="M138 72 C 154 72, 154 98, 136 98"
              fill="none"
              stroke="#F8FAFC"
              strokeWidth="7"
              strokeLinecap="round"
            />

            <path
              d="M72 64 L 140 64 L 134 104 C 132 116, 80 116, 78 104 Z"
              fill="#FFFFFF"
            />
            <ellipse cx="106" cy="64" rx="34" ry="9" fill="#78350F" />
            <path
              d="M96 64 C 102 60, 110 60, 116 64 C 110 68, 102 68, 96 64 Z"
              fill="#FDE68A"
            />

            <ellipse cx="64" cy="130" rx="6" ry="4" transform="rotate(-20 64 130)" fill="#451A03" />
            <ellipse cx="76" cy="134" rx="5.5" ry="3.8" transform="rotate(15 76 134)" fill="#78350F" />
          </svg>

          <div className="relative z-10 pt-8">
            <p className="text-2xl sm:text-3xl font-semibold text-lime-200 tracking-tight">
              {growthPercentage >= 0 ? `+${growthPercentage}%` : `${growthPercentage}%`}
            </p>
            <p className="text-xs text-emerald-100/90 mt-0.5">Dibanding hari kemarin</p>
          </div>
        </div>
      </div>

      <ThermalReceiptModal
        order={receiptOrder}
        onClose={() => setReceiptOrder(null)}
      />
    </div>
  );
}