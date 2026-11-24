'use client';

import React, { useState } from 'react';
import { Asset, StatItem } from '@/types/finance';
import { InlineStatExplainer } from './StatExplainerModal';

interface EtfTabsProps {
  asset: Asset;
  selectedMetricId?: string | null;
  activeExplainedStat?: StatItem | null;
  onSelectStat: (stat: StatItem) => void;
  onCloseExplainer?: () => void;
  onScrollToChart?: () => void;
  onPipReact: (mood: 'happy' | 'curious' | 'alert' | 'excited', msg: string) => void;
}

export function EtfTabs({
  asset,
  selectedMetricId,
  activeExplainedStat,
  onSelectStat,
  onCloseExplainer,
  onScrollToChart,
  onPipReact,
}: EtfTabsProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'stats' | 'composition'>('overview');

  const { overview, stats, composition } = asset;

  const handleTabChange = (tab: 'overview' | 'stats' | 'composition') => {
    setActiveTab(tab);
    if (tab === 'overview') {
      onPipReact('happy', 'Les ETFs permettent d\'acheter un panier diversifié en 1 seule transaction.');
    } else if (tab === 'stats') {
      onPipReact('curious', 'Touche n\'importe quelle métrique pour comprendre les frais et le risque !');
    } else if (tab === 'composition') {
      onPipReact('excited', 'Regarde ce qui se cache à l\'intérieur de ce panier d\'investissement !');
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* 3 Tabs Header */}
      <div className="grid grid-cols-3 gap-2 bg-slate-200/60 p-1.5 rounded-2xl border-2 border-kubo-border">
        <button
          onClick={() => handleTabChange('overview')}
          className={`py-2 px-1 text-center font-black text-xs sm:text-sm rounded-xl transition-all duration-75 select-none active:translate-y-0.5 ${
            activeTab === 'overview'
              ? 'bg-kubo-surface text-kubo-text border-2 border-kubo-border border-b-4 border-b-kubo-shadow shadow-sm'
              : 'text-kubo-muted hover:text-kubo-text'
          }`}
        >
          👁️ Vue d'ensemble
        </button>

        <button
          onClick={() => handleTabChange('stats')}
          className={`py-2 px-1 text-center font-black text-xs sm:text-sm rounded-xl transition-all duration-75 select-none active:translate-y-0.5 ${
            activeTab === 'stats'
              ? 'bg-kubo-surface text-kubo-text border-2 border-kubo-border border-b-4 border-b-kubo-shadow shadow-sm'
              : 'text-kubo-muted hover:text-kubo-text'
          }`}
        >
          📊 Chiffres Clés
        </button>

        <button
          onClick={() => handleTabChange('composition')}
          className={`py-2 px-1 text-center font-black text-xs sm:text-sm rounded-xl transition-all duration-75 select-none active:translate-y-0.5 ${
            activeTab === 'composition'
              ? 'bg-kubo-surface text-kubo-text border-2 border-kubo-border border-b-4 border-b-kubo-shadow shadow-sm'
              : 'text-kubo-muted hover:text-kubo-text'
          }`}
        >
          🧩 Composition
        </button>
      </div>

      {/* Tab 1: Vue d'ensemble */}
      {activeTab === 'overview' && (
        <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          <section className="bg-kubo-surface rounded-2xl border-2 border-kubo-border border-b-4 border-b-kubo-shadow p-4 sm:p-5">
            <h3 className="font-fredoka font-black text-base text-kubo-text mb-2 flex items-center gap-2">
              <span>📖</span>
              <span>En deux mots</span>
            </h3>
            <p className="text-xs sm:text-sm font-bold text-kubo-text leading-relaxed">
              {overview.summary}
            </p>
          </section>

          <section className="bg-kubo-surface rounded-2xl border-2 border-kubo-border border-b-4 border-b-kubo-shadow p-4 sm:p-5">
            <h3 className="font-fredoka font-black text-base text-kubo-text mb-3 flex items-center gap-2">
              <span>🌐</span>
              <span>{overview.barTitle}</span>
            </h3>

            <div className="space-y-3">
              {overview.bars.map((bar, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-black text-kubo-text">
                    <span>{bar.label}</span>
                    <span className="font-mono">{bar.valText}</span>
                  </div>
                  <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${bar.pct}%`, backgroundColor: bar.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-emerald-50 rounded-2xl border-2 border-emerald-300 border-b-4 border-b-emerald-600 p-4">
            <div className="flex items-center gap-2 mb-1.5 text-xs font-black uppercase text-emerald-800">
              <span>💡</span>
              <span>Le conseil de l'investisseur</span>
            </div>
            <p className="text-xs sm:text-sm font-extrabold text-emerald-950 leading-relaxed italic">
              {overview.quote}
            </p>
          </section>
        </div>
      )}

      {/* Tab 2: Chiffres Clés */}
      {activeTab === 'stats' && (
        <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          <div className="flex items-center justify-between px-1 text-xs font-black text-kubo-muted">
            <span>TOUCHE UNE CARTE → COURBE 5 ANS + DÉCRYPTAGE</span>
            <span className="text-kubo-green">📈 + 3 ÉTAGES</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {Object.values(stats).map((stat) => {
              const isSelected = selectedMetricId === stat.id;
              const isExplained = activeExplainedStat?.id === stat.id;
              const hasHistory = Boolean(stat.history && stat.history.length > 0);
              return (
                <button
                  key={stat.id}
                  onClick={() => onSelectStat(stat)}
                  className={`rounded-2xl border-2 border-b-4 p-3.5 text-left transition-all duration-75 select-none active:translate-y-1 active:border-b-2 flex flex-col justify-between cursor-pointer ${
                    isSelected || isExplained
                      ? 'bg-[#E5F6FD] border-[#1CB0F6] border-b-[#1899D6] ring-2 ring-[#1CB0F6]/40'
                      : 'bg-kubo-surface border-kubo-border border-b-kubo-shadow hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xl p-1.5 rounded-xl bg-slate-100 border border-kubo-border">
                      {stat.emoji}
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-wider text-kubo-green-dark bg-kubo-green-soft px-2 py-0.5 rounded-full border border-kubo-green">
                      {stat.badge}
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-extrabold text-kubo-muted block line-clamp-1">
                      {stat.label}
                    </span>
                    <div className="flex items-baseline justify-between gap-1 mt-0.5">
                      <span className="text-lg sm:text-xl font-black font-fredoka text-kubo-text">
                        {stat.value}
                      </span>
                      {hasHistory && (
                        <span
                          className={`text-[9px] font-black px-1.5 py-0.5 rounded-md border ${
                            isSelected
                              ? 'bg-[#1CB0F6] text-white border-[#1899D6]'
                              : 'bg-slate-100 text-kubo-muted border-slate-200'
                          }`}
                        >
                          {isSelected ? '📈 En haut' : '📈 5 ans'}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {activeExplainedStat ? (
            <InlineStatExplainer
              stat={activeExplainedStat}
              onClose={() => onCloseExplainer && onCloseExplainer()}
              onScrollToChart={onScrollToChart}
            />
          ) : (
            <div className="p-3 bg-emerald-50 border-2 border-emerald-200 rounded-2xl text-center">
              <p className="text-xs font-bold text-emerald-900">
                🏷️ Clique sur un ratio ci-dessus pour tracer son évolution sur 5 ans en haut et afficher l'explication en 3 étages juste ici !
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Composition */}
      {activeTab === 'composition' && composition && (
        <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          {/* Top 5 Holdings */}
          <section className="bg-kubo-surface rounded-2xl border-2 border-kubo-border border-b-4 border-b-kubo-shadow p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-fredoka font-black text-base text-kubo-text flex items-center gap-2">
                <span>🏆</span>
                <span>Top 5 des Entreprises Détenues</span>
              </h3>
              <span className="text-[11px] font-black text-kubo-blue bg-kubo-blue-soft px-2 py-0.5 rounded-full border border-kubo-blue">
                {composition.holdingsCount} titres au total
              </span>
            </div>

            <div className="space-y-2">
              {composition.topHoldings.map((h, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-kubo-border hover:bg-slate-100/80 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">{h.emoji}</span>
                    <div>
                      <span className="text-xs sm:text-sm font-black text-kubo-text block leading-tight">
                        {h.name}
                      </span>
                      <span className="text-[10px] font-extrabold font-mono text-kubo-muted">
                        {h.ticker}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs sm:text-sm font-black font-mono text-kubo-text">
                      {h.weight}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Sector Breakdown */}
          <section className="bg-kubo-surface rounded-2xl border-2 border-kubo-border border-b-4 border-b-kubo-shadow p-4 sm:p-5">
            <h3 className="font-fredoka font-black text-base text-kubo-text mb-3 flex items-center gap-2">
              <span>📊</span>
              <span>Répartition par Secteurs</span>
            </h3>

            <div className="space-y-2.5">
              {composition.sectors.map((sec, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-black text-kubo-text">
                    <span>{sec.name}</span>
                    <span className="font-mono">{sec.pct}%</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${sec.pct}%`, backgroundColor: sec.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Rebalancing & trivia */}
          <section className="bg-kubo-yellow-soft/70 rounded-2xl border-2 border-kubo-yellow border-b-4 border-b-kubo-yellow-dark p-4">
            <div className="flex items-center gap-2 mb-1 text-xs font-black uppercase text-[#8F6400]">
              <span>🔄</span>
              <span>Rééquilibrage : {composition.rebalancing}</span>
            </div>
            <p className="text-xs font-bold text-[#5C4200] leading-relaxed">
              {composition.didYouKnow}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
