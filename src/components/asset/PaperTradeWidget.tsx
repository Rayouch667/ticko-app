'use client';

import React, { useState } from 'react';
import { Asset, PipMood } from '@/types/finance';
import { useWatchlist } from '@/context/WatchlistContext';
import confetti from 'canvas-confetti';
import { Wallet, TrendingUp, TrendingDown } from 'lucide-react';

interface PaperTradeWidgetProps {
  asset: Asset;
  onPipReact?: (mood: PipMood, msg: string) => void;
}

export function PaperTradeWidget({ asset, onPipReact }: PaperTradeWidgetProps) {
  const { cashBalance, positions, buyAsset, sellAsset } = useWatchlist();
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  const position = positions.find((p) => p.ticker === asset.id);
  const ownedShares = position?.shares || 0;
  const price = asset.currentPrice;

  const handleBuy = (qty: number) => {
    const res = buyAsset(asset.id, qty, price);
    setFeedback({ text: res.message, ok: res.ok });

    if (res.ok) {
      try {
        confetti({
          particleCount: 25,
          spread: 50,
          origin: { y: 0.7 },
          colors: ['#58CC02', '#FFC800', '#1CB0F6'],
        });
      } catch {
        // ignore
      }
      if (onPipReact) {
        onPipReact(
          'bullish',
          `Bravo ! Tu viens d'ajouter ${qty} part(s) de $${asset.id} à ton portefeuille virtuel. Suis ton évolution dans l'onglet Portefeuille !`
        );
      }
    } else if (onPipReact) {
      onPipReact('curious', res.message);
    }
  };

  const handleSell = (qty: number) => {
    const res = sellAsset(asset.id, qty, price);
    setFeedback({ text: res.message, ok: res.ok });

    if (res.ok && onPipReact) {
      onPipReact('neutral', `Vente simulée de ${qty} $${asset.id} enregistrée. Ton cash virtuel a été crédité !`);
    }
  };

  return (
    <section className="bg-white rounded-3xl border-2 border-tiko-border border-b-4 border-b-tiko-shadow p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-tiko-gold-soft border-2 border-tiko-border flex items-center justify-center">
            <Wallet className="w-4 h-4 text-tiko-text" />
          </div>
          <div>
            <h3 className="font-fredoka font-black text-sm sm:text-base text-tiko-text leading-none">
              Simulateur Virtuel
            </h3>
            <span className="text-[10px] font-black text-tiko-muted uppercase tracking-wider">
              Paper Trading • 0€ Réel
            </span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-black uppercase text-tiko-muted block">
            Cash disponible
          </span>
          <span className="font-mono font-black text-sm text-tiko-mint-dark">
            {cashBalance.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $
          </span>
        </div>
      </div>

      {/* Position summary */}
      <div className="bg-tiko-bg rounded-2xl border-2 border-tiko-border p-3 flex items-center justify-between text-xs">
        <div>
          <span className="font-bold text-tiko-muted block">Détenu actuellement :</span>
          <span className="font-fredoka font-black text-base text-tiko-text">
            {ownedShares} part{ownedShares > 1 ? 's' : ''} (${asset.id})
          </span>
        </div>
        {ownedShares > 0 && position && (
          <div className="text-right">
            <span className="font-bold text-tiko-muted block">Valeur position :</span>
            <span className="font-mono font-black text-sm text-tiko-text">
              {(ownedShares * price).toFixed(2)} $
            </span>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => handleBuy(1)}
          className="flex items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-tiko-mint text-white font-black text-xs border-2 border-tiko-border border-b-4 border-b-tiko-shadow active:translate-y-1 active:border-b-2 transition-all cursor-pointer"
        >
          <TrendingUp className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Acheter 1</span>
        </button>

        <button
          onClick={() => handleBuy(5)}
          className="flex items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-tiko-sky text-white font-black text-xs border-2 border-tiko-border border-b-4 border-b-tiko-shadow active:translate-y-1 active:border-b-2 transition-all cursor-pointer"
        >
          <TrendingUp className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Acheter 5</span>
        </button>

        <button
          onClick={() => handleSell(1)}
          disabled={ownedShares <= 0}
          className="flex items-center justify-center gap-1 py-2.5 px-2 rounded-2xl bg-tiko-coral text-white font-black text-xs border-2 border-tiko-border border-b-4 border-b-tiko-shadow active:translate-y-1 active:border-b-2 transition-all cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
        >
          <TrendingDown className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Vendre 1</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-2.5 rounded-xl border-2 text-xs font-extrabold text-center animate-[popIn_0.2s_ease-out] ${
            feedback.ok
              ? 'bg-tiko-mint-soft border-tiko-mint text-tiko-mint-dark'
              : 'bg-tiko-coral-soft border-tiko-coral text-tiko-coral-dark'
          }`}
        >
          {feedback.text}
        </div>
      )}
    </section>
  );
}
