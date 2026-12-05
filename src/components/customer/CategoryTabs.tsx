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
    bgColor: 'bg-amber-100',
    iconColor: 'text-amber-600',
    activeRing: 'ring-2 ring-amber-500 bg-amber-500 text-white',
  },
  emerald: {
    bgColor: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    activeRing: 'ring-2 ring-emerald-500 bg-emerald-600 text-white',
  },
  sky: {
    bgColor: 'bg-sky-100',
    iconColor: 'text-sky-600',
    activeRing: 'ring-2 ring-sky-500 bg-sky-600 text-white',
  },
  rose: {
    bgColor: 'bg-rose-100',
    iconColor: 'text-rose-600',
    activeRing: 'ring-2 ring-rose-500 bg-rose-600 text-white',
  },
  violet: {
    bgColor: 'bg-violet-100',
    iconColor: 'text-violet-600',
    activeRing: 'ring-2 ring-violet-500 bg-violet-600 text-white',
  },
  teal: {
    bgColor: 'bg-teal-100',
    iconColor: 'text-teal-600',
    activeRing: 'ring-2 ring-teal-500 bg-teal-600 text-white',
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
      bgColor: 'bg-violet-100',
      iconColor: 'text-violet-600',
      activeRing: 'ring-2 ring-violet-500 bg-violet-600 text-white',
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
    <div className="w-full overflow-x-auto py-1">
      <div className="mx-auto w-fit max-w-full flex items-center justify-start sm:justify-center sm:flex-wrap gap-3 sm:gap-5 px-1">
        {allItems.map((cat) => {
          const Icon = cat.icon;
          const isActive = selected === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelect(cat.id)}
              className="flex flex-col items-center justify-center group active:scale-90 transition-transform shrink-0 w-16 sm:w-20 cursor-pointer"
            >
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center transition-all ${
                  isActive
                    ? `${cat.activeRing} shadow-sm`
                    : `${cat.bgColor} ${cat.iconColor} group-hover:scale-105`
                }`}
              >
                <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <span
                className={`mt-1.5 text-[11px] sm:text-xs font-bold tracking-tight text-center w-full truncate ${
                  isActive ? 'text-slate-900' : 'text-slate-500'
                }`}
              >
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}