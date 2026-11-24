'use client';

import React from 'react';
import Link from 'next/link';
import { ASSETS_DATA, DEFAULT_WATCHLIST_TICKERS } from '@/data/assetsData';
import { useWatchlist } from '@/context/WatchlistContext';

export function TickerTape() {
  const { liveQuotes } = useWatchlist();
  const tapeAssets = DEFAULT_WATCHLIST_TICKERS.map((t) => {
    const base = ASSETS_DATA[t];
    if (!base) return null;
    const live = liveQuotes[t];
    return {
      ...base,
      currentPrice: live?.price ?? base.currentPrice,
      dailyDelta: live?.dailyDelta ?? base.dailyDelta,
    };
  }).filter((a): a is NonNullable<typeof a> => Boolean(a));

  const tips = [
    '💡 Pip : Investis régulièrement avec le DCA !',
    '📊 Rappel : 0% d\'ordres réels, 100% pédagogie',
    '❄️ $TIKO : La licorne polaire en plein décollage !',
  ];

  // Interleave tickers and tips
  const items = [
    { type: 'asset', data: tapeAssets[0] }, // TIKO
    { type: 'tip', text: tips[0] },
    { type: 'asset', data: tapeAssets[1] }, // GOOGL
    { type: 'asset', data: tapeAssets[2] }, // AAPL
    { type: 'tip', text: tips[1] },
    { type: 'asset', data: tapeAssets[3] }, // MSFT
    { type: 'asset', data: tapeAssets[4] }, // VOO
    { type: 'tip', text: tips[2] },
    { type: 'asset', data: tapeAssets[5] }, // QQQ
    { type: 'asset', data: tapeAssets[6] }, // XEQT
  ];

  return (
    <div className="w-full bg-[#1E293B] text-white h-9 overflow-hidden select-none border-b-2 border-tiko-border relative flex items-center z-20">
      {/* Container duplicated for seamless infinite loop */}
      <div className="flex items-center gap-6 whitespace-nowrap animate-ticker will-change-transform">
        {/* Loop 1 */}
        {items.map((item, idx) => {
          if (item.type === 'asset' && item.data) {
            const asset = item.data;
            const isPos = asset.dailyDelta >= 0;
            return (
              <Link
                key={`l1-asset-${idx}`}
                href={`/asset/${asset.id}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold hover:text-tiko-sky transition-colors cursor-pointer group"
              >
                <span className="font-fredoka text-[13px] text-white group-hover:underline">
                  ${asset.id}
                </span>
                <span className="text-slate-400 font-normal">
                  {asset.currentPrice.toFixed(2)}$
                </span>
                <span
                  className={`text-[11px] font-black px-1.5 py-0.2 rounded ${
                    isPos ? 'bg-[#58CC02]/20 text-[#58CC02]' : 'bg-[#FF4B4B]/20 text-[#FF4B4B]'
                  }`}
                >
                  {isPos ? '+' : ''}
                  {asset.dailyDelta.toFixed(1)}%
                </span>
              </Link>
            );
          }
          return (
            <span
              key={`l1-tip-${idx}`}
              className="text-xs font-extrabold text-[#FFC800] bg-[#FFC800]/10 px-2 py-0.5 rounded-full border border-[#FFC800]/30 font-nunito"
            >
              {item.text}
            </span>
          );
        })}

        {/* Loop 2 (exact duplicate for infinite scroll) */}
        {items.map((item, idx) => {
          if (item.type === 'asset' && item.data) {
            const asset = item.data;
            const isPos = asset.dailyDelta >= 0;
            return (
              <Link
                key={`l2-asset-${idx}`}
                href={`/asset/${asset.id}`}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold hover:text-tiko-sky transition-colors cursor-pointer group"
              >
                <span className="font-fredoka text-[13px] text-white group-hover:underline">
                  ${asset.id}
                </span>
                <span className="text-slate-400 font-normal">
                  {asset.currentPrice.toFixed(2)}$
                </span>
                <span
                  className={`text-[11px] font-black px-1.5 py-0.2 rounded ${
                    isPos ? 'bg-[#58CC02]/20 text-[#58CC02]' : 'bg-[#FF4B4B]/20 text-[#FF4B4B]'
                  }`}
                >
                  {isPos ? '+' : ''}
                  {asset.dailyDelta.toFixed(1)}%
                </span>
              </Link>
            );
          }
          return (
            <span
              key={`l2-tip-${idx}`}
              className="text-xs font-extrabold text-[#FFC800] bg-[#FFC800]/10 px-2 py-0.5 rounded-full border border-[#FFC800]/30 font-nunito"
            >
              {item.text}
            </span>
          );
        })}
      </div>
    </div>
  );
}
