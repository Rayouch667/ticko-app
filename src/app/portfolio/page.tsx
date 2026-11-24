'use client';

import React from 'react';
import Link from 'next/link';
import {
  Wallet,
  Flame,
  Trophy,
  RotateCcw,
  Volume2,
  VolumeX,
  ShieldCheck,
  ArrowUpRight,
  Lock,
  CheckCircle2,
} from 'lucide-react';
import { useWatchlist } from '@/context/WatchlistContext';
import { ASSETS_DATA, ACHIEVEMENT_BADGES } from '@/data/assetsData';
import { PipMascot } from '@/components/mascot/PipMascot';
import { DeltaBadge } from '@/components/ui/Badge';

export default function PortfolioPage() {
  const {
    cashBalance,
    positions,
    transactions,
    resetPortfolio,
    xp,
    streak,
    unlockedBadges,
    soundEnabled,
    toggleSound,
    liveQuotes,
  } = useWatchlist();

  // Compute live portfolio valuation
  const investedValue = positions.reduce((sum, pos) => {
    const asset = ASSETS_DATA[pos.ticker];
    const currentPrice = liveQuotes[pos.ticker]?.price ?? (asset ? asset.currentPrice : pos.avgPrice);
    return sum + pos.shares * currentPrice;
  }, 0);

  const totalWealth = cashBalance + investedValue;
  const totalProfit = totalWealth - 10000;
  const totalProfitPct = (totalProfit / 10000) * 100;
  const investedPct = totalWealth > 0 ? (investedValue / totalWealth) * 100 : 0;

  return (
    <div className="w-full flex flex-col">
      {/* Header */}
      <header className="bg-white px-5 py-3.5 border-b-3 border-tiko-border sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-tiko-mint flex items-center justify-center text-white border-2 border-tiko-border shadow-3d-sm">
              <Wallet className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-fredoka font-black text-lg text-tiko-text leading-none">
                Mon Portefeuille
              </h1>
              <span className="text-[10px] font-black text-tiko-mint-dark uppercase tracking-wider font-mono">
                Simulation • 0€ Réel
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Streak pill */}
            <div
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-tiko-coral-soft border-2 border-tiko-border text-tiko-coral-dark text-xs font-black"
              title="Série quotidienne"
            >
              <Flame className="w-3.5 h-3.5 fill-tiko-coral text-tiko-coral" />
              <span>{streak}j</span>
            </div>

            {/* Sound Toggle */}
            <button
              onClick={toggleSound}
              className="w-9 h-9 rounded-xl bg-white border-2 border-tiko-border border-b-4 border-b-tiko-shadow flex items-center justify-center text-tiko-text active:translate-y-1 active:border-b-2 transition-all cursor-pointer"
              title={soundEnabled ? 'Couper les sons' : 'Activer les sons'}
              aria-label="Son"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 stroke-[2.5]" />
              ) : (
                <VolumeX className="w-4 h-4 text-tiko-muted stroke-[2.5]" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="p-4 sm:p-5 space-y-4">
        {/* Hero Portfolio Balance Card */}
        <section className="bg-white rounded-3xl border-2 border-tiko-border border-b-4 border-b-tiko-shadow p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-black uppercase text-tiko-muted tracking-wider block mb-1">
                Valeur Totale Virtuelle
              </span>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl sm:text-4xl font-black font-fredoka text-tiko-text font-mono">
                  {totalWealth.toLocaleString('fr-FR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
                <span className="text-sm font-black text-tiko-muted">$</span>
              </div>
            </div>

            <DeltaBadge delta={totalProfitPct} />
          </div>

          {/* Allocation bar: Invested vs Cash */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-black text-tiko-muted">
              <span>Investi : {investedValue.toFixed(2)} $</span>
              <span>Cash : {cashBalance.toFixed(2)} $</span>
            </div>
            <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden border-2 border-tiko-border flex">
              <div
                className="h-full bg-tiko-sky transition-all duration-500"
                style={{ width: `${investedPct}%` }}
              />
            </div>
          </div>

          {/* Reset button */}
          <div className="pt-1 flex items-center justify-between border-t border-slate-100">
            <span className="text-xs font-extrabold text-tiko-muted">
              Capital de départ : 10 000,00 $
            </span>
            <button
              onClick={resetPortfolio}
              className="flex items-center gap-1 text-xs font-black text-tiko-coral-dark hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Réinitialiser</span>
            </button>
          </div>
        </section>

        {/* Pip commentary on portfolio */}
        <PipMascot
          mood={totalProfit >= 0 ? 'bullish' : 'curious'}
          message={
            positions.length === 0
              ? 'Ton portefeuille est encore 100% en cash ! Va sur la fiche $TIKO ou VOO pour simuler ton premier achat.'
              : totalProfit >= 0
              ? `Bien joué ! Tu as déjà cumulé ${xp} XP et ton portefeuille virtuel est dans le vert !`
              : 'Une petite baisse temporaire ? Pas de panique, la bourse récompense la patience à long terme.'
          }
          size="sm"
        />

        {/* Positions Held */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-fredoka font-black text-base text-tiko-text">
              📊 Mes Positions ({positions.length})
            </h2>
            <span className="text-[11px] font-black text-tiko-sky">
              {xp} XP cumulés
            </span>
          </div>

          {positions.length > 0 ? (
            <div className="space-y-2.5">
              {positions.map((pos) => {
                const asset = ASSETS_DATA[pos.ticker];
                const currentPrice = liveQuotes[pos.ticker]?.price ?? (asset ? asset.currentPrice : pos.avgPrice);
                const value = pos.shares * currentPrice;
                const pnlPct = ((currentPrice - pos.avgPrice) / pos.avgPrice) * 100;

                return (
                  <Link
                    key={pos.ticker}
                    href={`/asset/${pos.ticker}`}
                    className="block bg-white rounded-2xl border-2 border-tiko-border border-b-4 border-b-tiko-shadow p-3.5 active:translate-y-1 active:border-b-2 transition-all hover:bg-slate-50"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-fredoka font-black border-2 border-tiko-border"
                          style={{ backgroundColor: asset?.avatarColor || '#1CB0F6' }}
                        >
                          {asset?.avatarLetter || pos.ticker[0]}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-fredoka font-black text-base text-tiko-text">
                              ${pos.ticker}
                            </span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-tiko-muted" />
                          </div>
                          <span className="text-xs font-extrabold text-tiko-muted">
                            {pos.shares} part{pos.shares > 1 ? 's' : ''} • PRU {pos.avgPrice.toFixed(2)}$
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="block font-mono font-black text-sm text-tiko-text">
                          {value.toFixed(2)} $
                        </span>
                        <DeltaBadge delta={pnlPct} />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border-2 border-tiko-border border-b-4 border-b-tiko-shadow p-6 text-center space-y-3">
              <div className="text-3xl">💼</div>
              <p className="text-xs font-extrabold text-tiko-muted">
                Aucune position ouverte pour le moment.
              </p>
              <Link
                href="/asset/TIKO"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-tiko-gold text-tiko-text font-black text-xs border-2 border-tiko-border border-b-4 border-b-tiko-shadow active:translate-y-0.5"
              >
                <span>🐧 Tester avec $TIKO</span>
              </Link>
            </div>
          )}
        </section>

        {/* Badges & Gamification */}
        <section className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-fredoka font-black text-base text-tiko-text flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-tiko-gold-dark" />
              <span>Badges de Pip ({unlockedBadges.length}/{ACHIEVEMENT_BADGES.length})</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {ACHIEVEMENT_BADGES.map((badge) => {
              const isUnlocked = unlockedBadges.includes(badge.id);

              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl border-2 border-tiko-border p-3.5 flex items-center justify-between gap-3 transition-all ${
                    isUnlocked
                      ? 'bg-tiko-gold-soft border-b-4 border-b-tiko-shadow'
                      : 'bg-slate-100/80 opacity-75'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl border-2 border-tiko-border flex-shrink-0 ${
                        isUnlocked ? 'bg-white' : 'bg-slate-200 grayscale'
                      }`}
                    >
                      {badge.emoji}
                    </div>
                    <div>
                      <h4 className="font-fredoka font-black text-sm text-tiko-text">
                        {badge.title}
                      </h4>
                      <p className="text-[11px] font-bold text-tiko-muted leading-snug">
                        {badge.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex-shrink-0 text-right">
                    {isUnlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-black text-tiko-mint-dark bg-tiko-mint-soft px-2.5 py-1 rounded-full border border-tiko-border">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Obtenu
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-black text-tiko-muted bg-white px-2.5 py-1 rounded-full border border-tiko-border">
                        <Lock className="w-3 h-3" />
                        +{badge.xpReward} XP
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Transactions */}
        {transactions.length > 0 && (
          <section className="bg-white rounded-2xl border-2 border-tiko-border border-b-4 border-b-tiko-shadow p-4 space-y-2">
            <h3 className="font-fredoka font-black text-sm text-tiko-text">
              🧾 Dernières Simulations
            </h3>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {transactions.slice(0, 6).map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between text-xs font-bold py-1.5 border-b border-slate-100 last:border-0"
                >
                  <span className="text-tiko-text">
                    <span
                      className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-black mr-1.5 ${
                        tx.type === 'BUY'
                          ? 'bg-tiko-mint-soft text-tiko-mint-dark'
                          : 'bg-tiko-coral-soft text-tiko-coral-dark'
                      }`}
                    >
                      {tx.type === 'BUY' ? 'ACHAT' : 'VENTE'}
                    </span>
                    {tx.shares} × ${tx.ticker}
                  </span>
                  <span className="font-mono text-tiko-muted">
                    {(tx.shares * tx.price).toFixed(2)} $
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Legal & Disclaimer Footer */}
        <section className="bg-slate-200/70 rounded-2xl border-2 border-tiko-border p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-black text-tiko-text uppercase">
            <ShieldCheck className="w-4 h-4 text-tiko-sky-dark" />
            <span>Mentions Légales & Éthique</span>
          </div>
          <p className="text-[11px] font-bold text-tiko-muted leading-relaxed">
            <strong>Ticko</strong> est une application strictement dédiée à l'éducation financière et à la découverte des marchés. Aucun ordre réel n'est exécuté et aucune information affichée ne constitue un conseil en investissement personnalisé. Les performances passées ne préjugent pas des performances futures.
          </p>
        </section>
      </main>
    </div>
  );
}
