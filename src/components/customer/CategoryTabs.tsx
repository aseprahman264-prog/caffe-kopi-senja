'use client';

import React from 'react';
import { Category, CategoryConfig } from '@/types/cafe';
import { useCafe, DEFAULT_CATEGORIES } from '@/context/CafeContext';
import {
  LayoutGrid,
  Coffee,
  CupSoda,
  Croissant,
  UtensilsCrossed,
  Cake,
  IceCream,
  Pizza,
  Sparkles,
} from 'lucide-react';

interface CategoryTabsProps {
  selected: Category | 'All';
  onSelect: (cat: Category | 'All') => void;
}

const ICON_MAP: Record<CategoryConfig['iconName'], React.ElementType> = {
  Coffee,
  CupSoda,
  Croissant,
  UtensilsCrossed,
  Cake,
  IceCream,
  Pizza,
  Sparkles,
};

const COLOR_MAP: Record<
  CategoryConfig['colorTheme'],
  { bgColor: string; iconColor: string; activeRing: string }
> = {
  amber: {
    bgColor: 'bg-amber-50 border border-amber-200/70',
    iconColor: 'text-amber-600',
    activeRing: 'bg-amber-500 text-white',
  },
  emerald: {
    bgColor: 'bg-emerald-50 border border-emerald-200/70',
    iconColor: 'text-emerald-600',
    activeRing: 'bg-emerald-600 text-white',
  },
  sky: {
    bgColor: 'bg-sky-50 border border-sky-200/70',
    iconColor: 'text-sky-600',
    activeRing: 'bg-sky-600 text-white',
  },
  rose: {
    bgColor: 'bg-rose-50 border border-rose-200/70',
    iconColor: 'text-rose-600',
    activeRing: 'bg-rose-600 text-white',
  },
  violet: {
    bgColor: 'bg-violet-50 border border-violet-200/70',
    iconColor: 'text-violet-600',
    activeRing: 'bg-violet-600 text-white',
  },
  teal: {
    bgColor: 'bg-teal-50 border border-teal-200/70',
    iconColor: 'text-teal-600',
    activeRing: 'bg-teal-600 text-white',
  },
};

export default function CategoryTabs({ selected, onSelect }: CategoryTabsProps) {
  const { settings } = useCafe();
  const dynamicCategories =
    settings.categories && settings.categories.length > 0
      ? settings.categories
      : DEFAULT_CATEGORIES;

  const allItems = [
    {
      id: 'All',
      label: 'Semua',
      icon: LayoutGrid,
      bgColor: 'bg-emerald-50 border border-emerald-200/70',
      iconColor: 'text-emerald-600',
      activeRing: 'bg-emerald-600 text-white',
    },
    ...dynamicCategories.map((cat) => {
      const colors = COLOR_MAP[cat.colorTheme] || COLOR_MAP.amber;
      return {
        id: cat.id,
        label: cat.label,
        icon: ICON_MAP[cat.iconName] || Coffee,
        bgColor: colors.bgColor,
        iconColor: colors.iconColor,
        activeRing: colors.activeRing,
      };
    }),
  ];

  return (
    <div className="grid grid-cols-5 gap-1.5 py-0.5">
      {allItems.map((cat) => {
        const Icon = cat.icon;
        const isActive = selected === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat.id)}
            className="flex flex-col items-center justify-center group active:scale-95 transition-transform cursor-pointer py-1"
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                isActive ? cat.activeRing : `${cat.bgColor} ${cat.iconColor}`
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <span
              className={`mt-1 text-[10px] text-center w-full truncate ${
                isActive ? 'font-semibold text-emerald-700' : 'font-medium text-slate-600'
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