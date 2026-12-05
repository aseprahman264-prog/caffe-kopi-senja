import React from 'react';
import { CategoryConfig } from '@/types/cafe';
import {
  Coffee,
  CupSoda,
  Croissant,
  UtensilsCrossed,
  Cake,
  IceCream,
  Pizza,
  Sparkles,
} from 'lucide-react';

export const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80';

export const ICON_MAP: Record<CategoryConfig['iconName'], React.ElementType> = {
  Coffee,
  CupSoda,
  Croissant,
  UtensilsCrossed,
  Cake,
  IceCream,
  Pizza,
  Sparkles,
};

export const THEME_STYLES: Record<
  CategoryConfig['colorTheme'],
  { iconStyle: string; hoverStyle: string; activeStyle: string; swatch: string }
> = {
  amber: {
    iconStyle: 'bg-amber-100 text-amber-600',
    hoverStyle: 'hover:border-amber-300 hover:bg-amber-50/40',
    activeStyle: 'bg-amber-500 border-amber-500 text-white shadow-2xs',
    swatch: 'bg-amber-500',
  },
  emerald: {
    iconStyle: 'bg-emerald-100 text-emerald-600',
    hoverStyle: 'hover:border-emerald-300 hover:bg-emerald-50/40',
    activeStyle: 'bg-[#1E8E3E] border-[#1E8E3E] text-white shadow-2xs',
    swatch: 'bg-[#1E8E3E]',
  },
  sky: {
    iconStyle: 'bg-sky-100 text-sky-600',
    hoverStyle: 'hover:border-sky-300 hover:bg-sky-50/40',
    activeStyle: 'bg-sky-600 border-sky-600 text-white shadow-2xs',
    swatch: 'bg-sky-600',
  },
  rose: {
    iconStyle: 'bg-rose-100 text-rose-600',
    hoverStyle: 'hover:border-rose-300 hover:bg-rose-50/40',
    activeStyle: 'bg-rose-600 border-rose-600 text-white shadow-2xs',
    swatch: 'bg-rose-600',
  },
  violet: {
    iconStyle: 'bg-violet-100 text-violet-600',
    hoverStyle: 'hover:border-violet-300 hover:bg-violet-50/40',
    activeStyle: 'bg-violet-600 border-violet-600 text-white shadow-2xs',
    swatch: 'bg-violet-600',
  },
  teal: {
    iconStyle: 'bg-teal-100 text-teal-600',
    hoverStyle: 'hover:border-teal-300 hover:bg-teal-50/40',
    activeStyle: 'bg-teal-600 border-teal-600 text-white shadow-2xs',
    swatch: 'bg-teal-600',
  },
};