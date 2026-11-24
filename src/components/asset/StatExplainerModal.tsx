'use client';

import React from 'react';
import { X, TrendingUp, ArrowUp } from 'lucide-react';
import { StatItem } from '@/types/finance';
import { PipMascot } from '@/components/mascot/PipMascot';

interface StatExplainerProps {
  stat: StatItem | null;
  onClose: () => void;
  onScrollToChart?: () => void;
}

const colorThemes = {
  blue: {
    border: 'border-kubo-blue border-b-kubo-blue-dark',
    badge: 'bg-kubo-blue-soft text-kubo-blue-dark border-kubo-blue',
    bar: 'bg-kubo-blue',
  },
  green: {
    border: 'border-kubo-green border-b-kubo-green-dark',
    badge: 'bg-kubo-green-soft text-kubo-green-dark border-kubo-green',
    bar: 'bg-kubo-green',
  },
  yellow: {
    border: 'border-kubo-yellow border-b-kubo-yellow-dark',
    badge: 'bg-kubo-yellow-soft text-[#8F6400] border-kubo-yellow',
    bar: 'bg-kubo-yellow',
  },
  coral: {
    border: 'border-kubo-coral border-b-kubo-coral-dark',
    badge: 'bg-kubo-coral-soft text-kubo-coral-dark border-kubo-coral',
    bar: 'bg-kubo-coral',
  },
  purple: {
    border: 'border-kubo-purple border-b-kubo-purple-dark',
    badge: 'bg-kubo-purple-soft text-kubo-purple-dark border-kubo-purple',
    bar: 'bg-kubo-purple',
  },
};

export function InlineStatExplainer({
  stat,
  onClose,
  onScrollToChart,
}: StatExplainerProps) {
  if (!stat) return null;

  const theme = colorThemes[stat.color] || colorThemes.blue;
  const hasHistory = Boolean(stat.history && stat.history.length > 0);

  return (
    <section
      className={`w-full bg-white rounded-3xl border-2 border-b-4 ${theme.border} p-4 sm:p-5 shadow-md animate-[popIn_0.2s_ease-out] space-y-4`}
      aria-live="polite"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl p-2 rounded-2xl bg-slate-100 border-2 border-tiko-border">
            {stat.emoji}
          </span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-fredoka font-black text-base sm:text-lg text-tiko-text">
                {stat.label}
              </h3>
              <span
                className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${theme.badge}`}
              >
                {stat.badge}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xl sm:text-2xl font-black font-fredoka text-tiko-text">
                {stat.value}
              </span>
              {hasHistory && onScrollToChart && (
                <button
                  onClick={onScrollToChart}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E5F6FD] text-[#1899D6] border border-[#1CB0F6] text-[10px] font-black hover:bg-[#1CB0F6] hover:text-white transition-colors cursor-pointer"
                >
                  <TrendingUp className="w-3 h-3" />
                  <span>Courbe 5 ans affichée en haut</span>
                  <ArrowUp className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-8 h-8 rounded-xl flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-tiko-muted font-bold active:scale-95 transition-transform border border-tiko-border cursor-pointer flex-shrink-0"
          aria-label="Fermer l'explication"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tier 1: En clair */}
      <div className="p-3.5 rounded-2xl bg-blue-50/60 border-2 border-blue-200">
        <div className="flex items-center gap-1.5 mb-1 text-xs font-black uppercase tracking-wider text-kubo-blue-dark">
          <span>💡</span>
          <span>1. En clair</span>
        </div>
        <p className="text-xs sm:text-sm font-extrabold text-tiko-text leading-relaxed">
          {stat.plain}
        </p>
      </div>

      {/* Tier 2: Le contexte */}
      <div className="p-3.5 rounded-2xl bg-slate-50 border-2 border-tiko-border">
        <div className="flex items-center gap-1.5 mb-1.5 text-xs font-black uppercase tracking-wider text-tiko-muted">
          <span>📊</span>
          <span>2. Le contexte</span>
        </div>
        <p className="text-xs font-bold text-tiko-muted mb-3">
          {stat.contextText}
        </p>

        <div className="space-y-2">
          {stat.compare.map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs font-extrabold text-tiko-text">
                <span className={item.isTarget ? 'text-[#1899D6] font-black' : ''}>
                  {item.isTarget ? `👉 ${item.name}` : item.name}
                </span>
                <span className="font-mono font-black">{item.val}</span>
              </div>
              <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    item.isTarget ? theme.bar : 'bg-slate-400'
                  }`}
                  style={{ width: `${Math.min(100, Math.max(5, item.pct))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tier 3: La nuance */}
      <div className="p-3.5 rounded-2xl bg-kubo-yellow-soft/80 border-2 border-kubo-yellow">
        <div className="flex items-center gap-1.5 mb-1 text-xs font-black uppercase tracking-wider text-[#8F6400]">
          <span>⚠️</span>
          <span>3. La nuance</span>
        </div>
        <p className="text-xs sm:text-sm font-extrabold text-[#5C4200] leading-relaxed">
          {stat.nuance}
        </p>
      </div>
    </section>
  );
}

export function StatExplainerModal({ stat, onClose }: StatExplainerProps) {
  if (!stat) return null;
  return <InlineStatExplainer stat={stat} onClose={onClose} />;
}
