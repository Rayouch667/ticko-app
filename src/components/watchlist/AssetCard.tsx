'use client';

import React from 'react';
import Link from 'next/link';
import { Star } from 'lucide-react';
import { Asset } from '@/types/finance';
import { useWatchlist } from '@/context/WatchlistContext';
import { Badge, DeltaBadge } from '@/components/ui/Badge';

interface AssetCardProps {
  asset: Asset;
}

export function AssetCard({ asset }: AssetCardProps) {
  const { isInWatchlist, toggleWatchlist, liveQuotes } = useWatchlist();
  const inWatchlist = isInWatchlist(asset.id);
  const live = liveQuotes[asset.id];
  const displayPrice = live?.price ?? asset.currentPrice;
  const displayDelta = live?.dailyDelta ?? asset.dailyDelta;

  const handleStarClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist(asset.id);
  };

  const badgeVariant =
    asset.type === 'DÉMO'
      ? 'demo'
      : asset.type === 'ACTION'
      ? 'action'
      : 'etf';

  return (
    <Link
      href={`/asset/${asset.id}`}
      className="block group select-none transition-all duration-75 cursor-pointer"
    >
      <div
        className={`rounded-2xl border-2 border-tiko-border border-b-4 border-b-tiko-shadow p-3.5 sm:p-4 active:translate-y-1 active:border-b-2 transition-all hover:bg-slate-50 flex items-center justify-between gap-3 ${
          asset.id === 'TIKO' ? 'bg-amber-50/70 border-amber-900/80' : 'bg-white'
        }`}
      >
        {/* Left: Avatar + Title & Ticker */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center font-fredoka font-black text-lg text-white border-2 border-tiko-border shadow-3d-sm flex-shrink-0"
            style={{ backgroundColor: asset.avatarColor }}
          >
            {asset.avatarLetter}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="font-fredoka font-black text-base text-tiko-text truncate">
                ${asset.id}
              </span>
              <Badge variant={badgeVariant}>
                {asset.type}
              </Badge>
            </div>
            <p className="text-xs font-extrabold text-tiko-muted truncate max-w-[170px] sm:max-w-[210px]">
              {asset.name}
            </p>
          </div>
        </div>

        {/* Right: Price + Delta + Star */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="text-right">
            <span className="block font-fredoka font-black text-base sm:text-lg text-tiko-text font-mono">
              {displayPrice.toFixed(2)} {asset.currency === '$ CA' ? '$ CA' : asset.currency === '€ EUR' ? '€' : '$'}
            </span>
            <DeltaBadge delta={displayDelta} />
          </div>

          <button
            onClick={handleStarClick}
            className="p-2 rounded-xl text-tiko-muted hover:text-tiko-text active:scale-90 transition-transform cursor-pointer"
            title={inWatchlist ? 'Retirer de la watchlist' : 'Ajouter à la watchlist'}
            aria-label={inWatchlist ? 'Retirer de la watchlist' : 'Ajouter à la watchlist'}
          >
            <Star
              className={`w-5 h-5 ${
                inWatchlist
                  ? 'fill-tiko-gold text-tiko-gold stroke-tiko-border'
                  : 'text-tiko-soft stroke-2'
              }`}
            />
          </button>
        </div>
      </div>
    </Link>
  );
}
