'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Wallet, BookOpen } from 'lucide-react';
import { useWatchlist } from '@/context/WatchlistContext';

export function BottomNav() {
  const pathname = usePathname();
  const { positions, isOnboardingOpen } = useWatchlist();

  if (isOnboardingOpen) return null;

  const isExplorer = pathname === '/' || pathname.startsWith('/asset/');
  const isPortfolio = pathname === '/portfolio';
  const isGlossary = pathname === '/glossary';

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none px-4 pb-3 safe-bottom animate-[slideUp_0.25s_ease-out]">
      <div className="w-full max-w-[480px] bg-white border-2 border-tiko-border border-b-4 border-b-tiko-shadow rounded-2xl p-1.5 grid grid-cols-3 gap-1.5 pointer-events-auto shadow-xl">
        <Link
          href="/"
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl font-black text-xs transition-all duration-75 select-none border-2 active:translate-y-0.5 ${
            isExplorer
              ? 'bg-tiko-sky text-white border-tiko-border border-b-4 shadow-3d-sm'
              : 'bg-transparent text-tiko-muted border-transparent hover:bg-slate-100'
          }`}
        >
          <Compass className={`w-4 h-4 ${isExplorer ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span>Explorer</span>
        </Link>

        <Link
          href="/portfolio"
          className={`relative flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl font-black text-xs transition-all duration-75 select-none border-2 active:translate-y-0.5 ${
            isPortfolio
              ? 'bg-tiko-gold text-tiko-text border-tiko-border border-b-4 shadow-3d-sm'
              : 'bg-transparent text-tiko-muted border-transparent hover:bg-slate-100'
          }`}
        >
          <Wallet className={`w-4 h-4 ${isPortfolio ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span>Portefeuille</span>
          {positions.length > 0 && (
            <span className="w-4 h-4 rounded-full bg-tiko-mint text-white text-[9px] font-black flex items-center justify-center border border-tiko-border">
              {positions.length}
            </span>
          )}
        </Link>

        <Link
          href="/glossary"
          className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl font-black text-xs transition-all duration-75 select-none border-2 active:translate-y-0.5 ${
            isGlossary
              ? 'bg-tiko-mint text-white border-tiko-border border-b-4 shadow-3d-sm'
              : 'bg-transparent text-tiko-muted border-transparent hover:bg-slate-100'
          }`}
        >
          <BookOpen className={`w-4 h-4 ${isGlossary ? 'stroke-[2.5]' : 'stroke-2'}`} />
          <span>Glossaire</span>
        </Link>
      </div>
    </nav>
  );
}
