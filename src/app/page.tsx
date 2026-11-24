'use client';

import React, { useState, useMemo } from 'react';
import { Search, Sparkles, Filter, Plus, Volume2, VolumeX, Flame } from 'lucide-react';
import { ASSETS_DATA, DAILY_TIPS } from '@/data/assetsData';
import { useWatchlist } from '@/context/WatchlistContext';
import { AssetCard } from '@/components/watchlist/AssetCard';
import { PipMascot } from '@/components/mascot/PipMascot';
import { TickerTape } from '@/components/ui/TickerTape';
import { OnboardingTour } from '@/components/onboarding/OnboardingTour';
import { PipLabWidget } from '@/components/home/PipLabWidget';

export default function HomePage() {
  const { watchlist, streak, xp, soundEnabled, toggleSound } = useWatchlist();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'ACTION' | 'ETF' | 'DÉMO'>('ALL');
  const [activeTab, setActiveTab] = useState<'WATCHLIST' | 'CATALOG'>('WATCHLIST');
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Tip of the day selector based on current date
  const tipOfTheDay = useMemo(() => {
    const today = new Date().getDate();
    return DAILY_TIPS[today % DAILY_TIPS.length];
  }, []);

  const allAssets = useMemo(() => Object.values(ASSETS_DATA), []);

  // Filtered assets based on search and active tab
  const displayedAssets = useMemo(() => {
    let list = allAssets;

    if (activeTab === 'WATCHLIST') {
      list = list.filter((a) => watchlist.includes(a.id));
    }

    if (filterType !== 'ALL') {
      list = list.filter((a) => a.type === filterType);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (a) =>
          a.id.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.tickerLine.toLowerCase().includes(q)
      );
    }

    return list;
  }, [allAssets, activeTab, watchlist, filterType, searchQuery]);

  return (
    <div className="w-full flex flex-col">
      {/* 4. Live Ticker Tape tout en haut */}
      <TickerTape />

      {/* Top Header / Branding (Sans le bloc [T] ni le faux bouton $TIKO Actif) */}
      <header className="bg-white px-5 py-3.5 border-b-3 border-tiko-border sticky top-0 z-30">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-fredoka font-black text-2xl text-tiko-text tracking-tight block leading-none">
              Ticko<span className="text-tiko-gold">.</span>
            </span>
            <span className="text-[10px] font-black text-tiko-sky uppercase tracking-wider font-mono">
              Finance Sans Jargon
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <div
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-tiko-coral-soft border-2 border-tiko-border text-tiko-coral-dark text-xs font-black"
              title="Série quotidienne"
            >
              <Flame className="w-3.5 h-3.5 fill-tiko-coral text-tiko-coral" />
              <span>{streak}j</span>
            </div>

            <button
              onClick={() => setShowOnboarding(true)}
              className="px-2.5 py-1 rounded-full bg-[#E5F6FD] text-[#1899D6] border-2 border-b-3 border-tiko-border text-xs font-black active:translate-y-0.5 transition-all cursor-pointer"
              title="Relancer le didacticiel interactif"
            >
              ? Tutoriel
            </button>

            <button
              onClick={toggleSound}
              className="w-8 h-8 rounded-xl bg-white border-2 border-tiko-border border-b-3 flex items-center justify-center text-tiko-text active:translate-y-0.5 transition-all cursor-pointer"
              title={soundEnabled ? 'Couper le son' : 'Activer le son'}
              aria-label="Son"
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 stroke-[2.5]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-tiko-muted stroke-[2.5]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Didacticiel interactif plein écran (Framer Motion) */}
      <OnboardingTour
        forceOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
      />

      {/* Main Container */}
      <main className="p-4 sm:p-5 space-y-4">
        {/* Pip Greeting Widget */}
        <PipMascot
          mood="bullish"
          message="Salut ! Je suis Pip, ton coach trader en bretelles. Teste le Duel 1v1, simule ta boule de neige ou explore $TIKO sans risque !"
          size="md"
        />

        {/* Le Labo Interactif de Pip : Météo des Marchés | Duel 1v1 | Simulateur Boule de Neige */}
        <PipLabWidget />

        {/* Tip of the Day Card */}
        <div className="bg-tiko-gold-soft rounded-2xl border-2 border-tiko-border border-b-4 border-b-tiko-shadow p-3.5 sm:p-4 shadow-sm">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-black text-tiko-text uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 fill-tiko-gold text-tiko-border" />
              <span>Conseil du Jour</span>
            </div>
            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-white border border-tiko-border text-tiko-text">
              {tipOfTheDay.tag}
            </span>
          </div>
          <h4 className="font-fredoka font-black text-sm text-tiko-text mb-0.5">
            {tipOfTheDay.title}
          </h4>
          <p className="text-xs font-extrabold text-tiko-muted leading-snug">
            {tipOfTheDay.content}
          </p>
        </div>

        {/* Instant Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-tiko-muted absolute left-3.5 top-1/2 -translate-y-1/2 stroke-[2.5]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher une action, un ETF ou $TIKO..."
            className="w-full bg-white border-2 border-tiko-border border-b-4 border-b-tiko-shadow rounded-2xl pl-10 pr-4 py-3 text-xs sm:text-sm font-extrabold text-tiko-text placeholder:text-tiko-muted focus:outline-none focus:border-tiko-sky transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-black text-tiko-muted hover:text-tiko-text p-1 cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* View Toggle (Watchlist vs Tous les actifs) + Filter Pills */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2 bg-slate-200/70 p-1 rounded-2xl border-2 border-tiko-border">
            <button
              onClick={() => setActiveTab('WATCHLIST')}
              className={`py-2 px-2 text-center font-black text-xs sm:text-sm rounded-xl transition-all duration-75 select-none active:translate-y-0.5 cursor-pointer ${
                activeTab === 'WATCHLIST'
                  ? 'bg-white text-tiko-text border-2 border-tiko-border border-b-4 border-b-tiko-shadow shadow-sm'
                  : 'text-tiko-muted hover:text-tiko-text'
              }`}
            >
              ⭐ Ma Watchlist ({watchlist.length})
            </button>

            <button
              onClick={() => setActiveTab('CATALOG')}
              className={`py-2 px-2 text-center font-black text-xs sm:text-sm rounded-xl transition-all duration-75 select-none active:translate-y-0.5 cursor-pointer ${
                activeTab === 'CATALOG'
                  ? 'bg-white text-tiko-text border-2 border-tiko-border border-b-4 border-b-tiko-shadow shadow-sm'
                  : 'text-tiko-muted hover:text-tiko-text'
              }`}
            >
              🗂️ Tous les Actifs ({allAssets.length})
            </button>
          </div>

          {/* Sub-filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none pt-1">
            <span className="text-[11px] font-black uppercase text-tiko-muted flex items-center gap-1 flex-shrink-0">
              <Filter className="w-3 h-3" />
              Filtrer :
            </span>

            {(['ALL', 'ACTION', 'ETF', 'DÉMO'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1 rounded-xl text-xs font-black border-2 transition-all select-none active:translate-y-0.5 whitespace-nowrap cursor-pointer ${
                  filterType === type
                    ? 'bg-tiko-sky text-white border-tiko-border border-b-3 shadow-3d-sm'
                    : 'bg-white text-tiko-muted border-tiko-border border-b-3 hover:bg-slate-50'
                }`}
              >
                {type === 'ALL' ? 'Tous' : type === 'ACTION' ? 'Actions' : type === 'ETF' ? 'ETFs' : '⭐ Démo ($TIKO)'}
              </button>
            ))}
          </div>
        </div>

        {/* Asset Cards List */}
        <div className="space-y-2.5 pt-1">
          {displayedAssets.length > 0 ? (
            displayedAssets.map((asset) => (
              <AssetCard key={asset.id} asset={asset} />
            ))
          ) : (
            <div className="bg-white rounded-2xl border-2 border-tiko-border border-b-4 border-b-tiko-shadow p-8 text-center space-y-3">
              <div className="text-4xl">🐧🔍</div>
              <h4 className="font-fredoka font-black text-base text-tiko-text">
                Aucun actif trouvé
              </h4>
              <p className="text-xs font-extrabold text-tiko-muted">
                {activeTab === 'WATCHLIST'
                  ? 'Ta watchlist est vide pour ce filtre. Explore le catalogue pour ajouter des titres avec l\'étoile !'
                  : 'Aucun résultat ne correspond à ta recherche.'}
              </p>
              {activeTab === 'WATCHLIST' && (
                <button
                  onClick={() => setActiveTab('CATALOG')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-tiko-sky text-white font-black text-xs border-2 border-tiko-border border-b-4 border-b-tiko-shadow"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Explorer le catalogue</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Educational Disclaimer */}
        <footer className="pt-2 pb-4 text-center">
          <p className="text-[11px] font-bold text-tiko-muted leading-snug px-2">
            🛡️ <strong>Ticko</strong> est un outil éducatif de simulation boursière. Aucun ordre réel n'est exécuté et ceci ne constitue pas un conseil financier.
          </p>
        </footer>
      </main>
    </div>
  );
}
