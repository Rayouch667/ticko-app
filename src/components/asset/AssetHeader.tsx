'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Star } from 'lucide-react';
import { Asset } from '@/types/finance';
import { useWatchlist } from '@/context/WatchlistContext';
import { Badge, DeltaBadge } from '@/components/ui/Badge';
import confetti from 'canvas-confetti';

interface AssetHeaderProps {
  asset: Asset;
  activePrice: number;
  activeDelta: number;
  scrubDate?: string | null;
  unitLabel?: string;
}

export function AssetHeader({
  asset,
  activePrice,
  activeDelta,
  scrubDate,
  unitLabel,
}: AssetHeaderProps) {
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const inWatchlist = isInWatchlist(asset.id);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    toggleWatchlist(asset.id);
    if (!inWatchlist) {
      try {
        confetti({
          particleCount: 35,
          spread: 60,
          origin: { y: 0.3 },
          colors: ['#58CC02', '#1CB0F6', '#FFC800'],
        });
      } catch (err) {
        // ignore
      }
    }
  };

  const badgeVariant =
    asset.type === 'DÉMO'
      ? 'demo'
      : asset.type === 'ACTION'
      ? 'action'
      : 'etf';

  return (
    <div className="w-full">
      {/* Top navigation row */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <Link
          href="/"
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-white border-2 border-tiko-border border-b-4 border-b-tiko-shadow active:translate-y-1 active:border-b-2 transition-all text-tiko-text"
          aria-label="Retour à l'accueil"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
        </Link>

        <div className="flex items-center gap-2">
          <Badge variant={badgeVariant}>
            {asset.type}
          </Badge>

          <button
            onClick={handleToggle}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-b-4 border-tiko-border font-black text-xs select-none active:translate-y-1 active:border-b-2 transition-all cursor-pointer ${
              inWatchlist
                ? 'bg-tiko-gold text-tiko-text border-b-tiko-shadow'
                : 'bg-white text-tiko-muted border-b-tiko-shadow hover:bg-slate-50'
            }`}
          >
            <Star
              className={`w-3.5 h-3.5 ${
                inWatchlist ? 'fill-tiko-text stroke-tiko-text' : 'stroke-tiko-muted'
              }`}
            />
            <span>{inWatchlist ? 'Suivi' : 'Suivre'}</span>
          </button>
        </div>
      </div>

      {/* Asset Identity Row */}
      <div className="flex items-center gap-3.5 mb-3">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center font-fredoka font-black text-xl text-white border-2 border-tiko-border shadow-3d-sm flex-shrink-0"
          style={{ backgroundColor: asset.avatarColor }}
        >
          {asset.avatarLetter}
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-black font-fredoka text-tiko-text tracking-tight leading-none">
            {asset.name}
          </h1>
          <p className="text-xs font-bold text-tiko-muted mt-0.5">
            {asset.tickerLine}
          </p>
        </div>
      </div>

      {/* Price & Delta Row */}
      <div className="flex items-baseline justify-between pt-1">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black font-fredoka text-tiko-text tracking-tight font-mono">
              {activePrice.toFixed(2)}
            </span>
            <span className="text-sm font-extrabold text-tiko-muted">
              {unitLabel ?? asset.currency}
            </span>
          </div>

          {scrubDate && (
            <span className="text-[11px] font-bold text-tiko-sky animate-pulse block">
              📅 {scrubDate}
            </span>
          )}
        </div>

        <DeltaBadge delta={activeDelta} />
      </div>
    </div>
  );
}
