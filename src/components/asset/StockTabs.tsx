'use client';

import React, { useState } from 'react';
import { Asset, StatItem } from '@/types/finance';
import { MiniScenarioQuiz } from './MiniScenarioQuiz';
import { InlineStatExplainer } from './StatExplainerModal';

interface StockTabsProps {
  asset: Asset;
  selectedMetricId?: string | null;
  activeExplainedStat?: StatItem | null;
  onSelectStat: (stat: StatItem) => void;
  onCloseExplainer?: () => void;
  onScrollToChart?: () => void;
  onPipReact: (mood: 'happy' | 'curious' | 'alert' | 'excited', msg: string) => void;
}

export function StockTabs({
  asset,
  selectedMetricId,
  activeExplainedStat,
  onSelectStat,
  onCloseExplainer,
  onScrollToChart,
  onPipReact,
}: StockTabsProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'stats' | 'earnings'>('overview');

  const { overview, stats, earnings } = asset;

  const handleTabChange = (tab: 'overview' | 'stats' | 'earnings') => {
    setActiveTab(tab);
    if (tab === 'overview') {
      onPipReact('happy', 'La vue d\'ensemble te permet de comprendre d\'où vient l\'argent de l\'entreprise.');
    } else if (tab === 'stats') {
      onPipReact('curious', 'Touche n\'importe quelle tuile pour ouvrir l\'explication en 3 étages !');
    } else if (tab === 'earnings') {
      onPipReact('excited', 'Les résultats trimestriels ! Découvre si Google a battu les attentes de Wall Street.');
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
          onClick={() => handleTabChange('earnings')}
          className={`py-2 px-1 text-center font-black text-xs sm:text-sm rounded-xl transition-all duration-75 select-none active:translate-y-0.5 ${
            activeTab === 'earnings'
              ? 'bg-kubo-surface text-kubo-text border-2 border-kubo-border border-b-4 border-b-kubo-shadow shadow-sm'
              : 'text-kubo-muted hover:text-kubo-text'
          }`}
        >
          🚀 Earnings
        </button>
      </div>

      {/* Tab 1: Vue d'ensemble */}
      {activeTab === 'overview' && (
        <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          {/* Summary card */}
          <section className="bg-kubo-surface rounded-2xl border-2 border-kubo-border border-b-4 border-b-kubo-shadow p-4 sm:p-5">
            <h3 className="font-fredoka font-black text-base text-kubo-text mb-2 flex items-center gap-2">
              <span>📖</span>
              <span>En deux mots</span>
            </h3>
            <p className="text-xs sm:text-sm font-bold text-kubo-text leading-relaxed">
              {overview.summary}
            </p>
          </section>

          {/* Revenue breakdown */}
          <section className="bg-kubo-surface rounded-2xl border-2 border-kubo-border border-b-4 border-b-kubo-shadow p-4 sm:p-5">
            <h3 className="font-fredoka font-black text-base text-kubo-text mb-3 flex items-center gap-2">
              <span>🥧</span>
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

          {/* Did you know card */}
          <section className="bg-kubo-purple-soft/60 rounded-2xl border-2 border-kubo-purple border-b-4 border-b-kubo-purple-dark p-4">
            <div className="flex items-center gap-2 mb-1.5 text-xs font-black uppercase text-kubo-purple-dark">
              <span>💡</span>
              <span>Le savais-tu ?</span>
            </div>
            <p className="text-xs sm:text-sm font-extrabold text-[#482860] leading-relaxed">
              {overview.didYouKnow}
            </p>
          </section>
        </div>
      )}

      {/* Tab 2: Chiffres Clés */}
      {activeTab === 'stats' && (
        <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          <div className="flex items-center justify-between px-1 text-xs font-black text-kubo-muted">
            <span>TOUCHE UNE CARTE → COURBE 5 ANS + DÉCRYPTAGE</span>
            <span className="text-kubo-blue">📈 + 3 ÉTAGES</span>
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
                    <span className="text-[10px] font-black uppercase tracking-wider text-kubo-blue-dark bg-kubo-blue-soft px-2 py-0.5 rounded-full border border-kubo-blue">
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
            <div className="p-3 bg-blue-50/70 border-2 border-blue-200 rounded-2xl text-center">
              <p className="text-xs font-bold text-kubo-blue-dark">
                👆 Clique sur un ratio ci-dessus pour tracer son évolution sur 5 ans en haut et afficher l'explication en 3 étages juste ici !
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Earnings */}
      {activeTab === 'earnings' && earnings && (
        <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          {/* History chart */}
          <section className="bg-kubo-surface rounded-2xl border-2 border-kubo-border border-b-4 border-b-kubo-shadow p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-fredoka font-black text-base text-kubo-text flex items-center gap-2">
                <span>📈</span>
                <span>Bénéfice par action (EPS)</span>
              </h3>
              <span className="text-[11px] font-black text-kubo-green bg-kubo-green-soft px-2 py-0.5 rounded-full border border-kubo-green">
                4/4 Battus
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-2">
              {earnings.history.map((item, idx) => {
                const maxVal = 2.4;
                const hExp = Math.round((item.expected / maxVal) * 80);
                const hAct = Math.round((item.actual / maxVal) * 80);

                return (
                  <div key={idx} className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-black text-kubo-muted">
                      {item.quarter}
                    </span>

                    {/* Bars pair container */}
                    <div className="h-28 w-full flex items-end justify-center gap-1.5 bg-slate-50 p-1.5 rounded-xl border border-kubo-border">
                      {/* Expected bar */}
                      <div className="flex flex-col items-center w-3.5">
                        <div
                          className="w-full bg-slate-300 rounded-t-md"
                          style={{ height: `${hExp}px` }}
                          title={`Attendu: ${item.expected}$`}
                        />
                      </div>

                      {/* Actual bar */}
                      <div className="flex flex-col items-center w-3.5">
                        <div
                          className="w-full bg-kubo-green rounded-t-md"
                          style={{ height: `${hAct}px` }}
                          title={`Réel: ${item.actual}$`}
                        />
                      </div>
                    </div>

                    <span className="text-[10px] font-black font-mono text-kubo-green-dark">
                      ${item.actual}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-4 mt-3 pt-2 border-t border-kubo-border text-[11px] font-bold text-kubo-muted">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-300 inline-block" />
                Attendu Wall Street
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-kubo-green inline-block" />
                Résultat Réel
              </span>
            </div>
          </section>

          {/* Interactive Scenario Quiz */}
          <MiniScenarioQuiz
            assetId={asset.id}
            quiz={earnings.quiz}
            onPipReact={onPipReact}
          />
        </div>
      )}
    </div>
  );
}
