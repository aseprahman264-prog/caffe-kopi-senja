'use client';

import React from 'react';
import { Category } from '@/types/cafe';
import { LayoutGrid, Coffee, CupSoda, Croissant, UtensilsCrossed } from 'lucide-react';

interface CategoryTabsProps {
  selected: Category | 'All';
  onSelect: (cat: Category | 'All') => void;
}

const CATEGORIES: {
  id: Category | 'All';
  label: string;
  icon: React.ElementType;
  bgColor: string;
  iconColor: string;
  activeRing: string;
}[] = [
  {
    id: 'All',
    label: 'Semua',
    icon: LayoutGrid,
    bgColor: 'bg-violet-100',
    iconColor: 'text-violet-600',
    activeRing: 'ring-2 ring-violet-500 bg-violet-600 text-white',
  },
  {
    id: 'Coffee',
    label: 'Coffee',
    icon: Coffee,
    bgColor: 'bg-amber-100',
    iconColor: 'text-amber-600',
    activeRing: 'ring-2 ring-amber-500 bg-amber-500 text-white',
  },
  {
    id: 'Non-Coffee',
    label: 'Non-Kopi',
    icon: CupSoda,
    bgColor: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    activeRing: 'ring-2 ring-emerald-500 bg-emerald-600 text-white',
  },
  {
    id: 'Snacks',
    label: 'Snack',
    icon: Croissant,
    bgColor: 'bg-sky-100',
    iconColor: 'text-sky-600',
    activeRing: 'ring-2 ring-sky-500 bg-sky-600 text-white',
  },
  {
    id: 'Main Course',
    label: 'Makanan',
    icon: UtensilsCrossed,
    bgColor: 'bg-rose-100',
    iconColor: 'text-rose-600',
    activeRing: 'ring-2 ring-rose-500 bg-rose-600 text-white',
  },
];

export default function CategoryTabs({ selected, onSelect }: CategoryTabsProps) {
  return (
    <div className="grid grid-cols-5 gap-1.5 sm:gap-4 py-1">
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isActive = selected === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className="flex flex-col items-center justify-center group active:scale-90 transition-transform"
          >
            <div
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center transition-all ${
                isActive ? `${cat.activeRing} shadow-sm` : `${cat.bgColor} ${cat.iconColor} group-hover:scale-105`
              }`}
            >
              <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <span
              className={`mt-1.5 text-[11px] sm:text-xs font-bold tracking-tight text-center ${
                isActive ? 'text-slate-900' : 'text-slate-500'
              }`}
            >
              {cat.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}