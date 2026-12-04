'use client';

import React from 'react';
import { useCafe } from '@/context/CafeContext';
import { MapPin } from 'lucide-react';

export default function Footer() {
  const { settings } = useCafe();

  return (
    <footer className="mt-10 border-t border-slate-100 bg-white py-5 px-4 text-center">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5 font-bold text-slate-600">
          <MapPin className="w-3.5 h-3.5 text-rose-500" />
          {settings.cafeName}
        </span>
        <span className="hidden sm:inline">•</span>
        <span>{settings.tagline}</span>
      </div>
    </footer>
  );
}