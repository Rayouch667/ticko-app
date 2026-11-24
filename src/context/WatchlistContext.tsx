'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DEFAULT_WATCHLIST_TICKERS, ASSETS_DATA, ACHIEVEMENT_BADGES } from '@/data/assetsData';
import { PortfolioPosition, PortfolioTransaction } from '@/types/finance';
import { playSound, triggerHaptic } from '@/lib/sound';

interface WatchlistContextType {
  watchlist: string[];
  addToWatchlist: (ticker: string) => void;
  removeFromWatchlist: (ticker: string) => void;
  toggleWatchlist: (ticker: string) => void;
  isInWatchlist: (ticker: string) => boolean;
  quizAnswers: Record<string, string>;
  saveQuizAnswer: (assetId: string, letter: string, isCorrect?: boolean) => void;
  resetQuizAnswer: (assetId: string) => void;
  isLoaded: boolean;
  // Paper Trading Portfolio
  cashBalance: number;
  positions: PortfolioPosition[];
  transactions: PortfolioTransaction[];
  buyAsset: (ticker: string, shares: number, price: number) => { ok: boolean; message: string };
  sellAsset: (ticker: string, shares: number, price: number) => { ok: boolean; message: string };
  resetPortfolio: () => void;
  // Gamification & Settings
  xp: number;
  streak: number;
  unlockedBadges: string[];
  exploredStats: string[];
  markStatExplored: (statKey: string) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  // Live Market Quotes
  liveQuotes: Record<string, { price: number; dailyDelta: number; isLive: boolean }>;
  // Onboarding state (hides BottomNav while active)
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (v: boolean) => void;
}

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

const WATCHLIST_STORAGE_KEY = 'ticko_user_watchlist_v1';
const QUIZ_STORAGE_KEY = 'ticko_user_quiz_progress_v1';
const PORTFOLIO_STORAGE_KEY = 'ticko_user_portfolio_v1';
const GAMIFICATION_STORAGE_KEY = 'ticko_user_gamification_v1';

const INITIAL_CASH = 10000;

export function WatchlistProvider({ children }: { children: React.ReactNode }) {
  const [watchlist, setWatchlist] = useState<string[]>(DEFAULT_WATCHLIST_TICKERS);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [cashBalance, setCashBalance] = useState<number>(INITIAL_CASH);
  const [positions, setPositions] = useState<PortfolioPosition[]>([]);
  const [transactions, setTransactions] = useState<PortfolioTransaction[]>([]);
  const [xp, setXp] = useState<number>(0);
  const [streak, setStreak] = useState<number>(1);
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);
  const [exploredStats, setExploredStats] = useState<string[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [liveQuotes, setLiveQuotes] = useState<
    Record<string, { price: number; dailyDelta: number; isLive: boolean }>
  >({});
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Fetch live market quotes on mount and refresh every 60 seconds
  useEffect(() => {
    let active = true;
    const loadQuotes = () => {
      fetch('/api/quotes')
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (active && json?.quotes) {
            setLiveQuotes(json.quotes);
          }
        })
        .catch(() => {});
    };

    loadQuotes();
    const interval = setInterval(loadQuotes, 60_000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedWatchlist = localStorage.getItem(WATCHLIST_STORAGE_KEY);
      if (savedWatchlist) {
        const parsed = JSON.parse(savedWatchlist);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setWatchlist(parsed);
        }
      }

      const savedQuiz = localStorage.getItem(QUIZ_STORAGE_KEY);
      if (savedQuiz) {
        setQuizAnswers(JSON.parse(savedQuiz));
      }

      const savedPortfolio = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
      if (savedPortfolio) {
        const p = JSON.parse(savedPortfolio);
        if (typeof p.cashBalance === 'number') setCashBalance(p.cashBalance);
        if (Array.isArray(p.positions)) setPositions(p.positions);
        if (Array.isArray(p.transactions)) setTransactions(p.transactions);
      }

      const savedGamification = localStorage.getItem(GAMIFICATION_STORAGE_KEY);
      const todayStr = new Date().toISOString().split('T')[0];

      if (savedGamification) {
        const g = JSON.parse(savedGamification);
        if (typeof g.xp === 'number') setXp(g.xp);
        if (Array.isArray(g.unlockedBadges)) setUnlockedBadges(g.unlockedBadges);
        if (Array.isArray(g.exploredStats)) setExploredStats(g.exploredStats);
        if (typeof g.soundEnabled === 'boolean') setSoundEnabled(g.soundEnabled);

        // Streak calculation
        let currentStreak = typeof g.streak === 'number' ? g.streak : 1;
        if (g.lastActiveDate && g.lastActiveDate !== todayStr) {
          const last = new Date(g.lastActiveDate);
          const today = new Date(todayStr);
          const diffDays = Math.round((today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
          if (diffDays === 1) {
            currentStreak += 1;
          } else if (diffDays > 1) {
            currentStreak = 1;
          }
        }
        setStreak(currentStreak);
        localStorage.setItem(
          GAMIFICATION_STORAGE_KEY,
          JSON.stringify({ ...g, streak: currentStreak, lastActiveDate: todayStr })
        );
      } else {
        localStorage.setItem(
          GAMIFICATION_STORAGE_KEY,
          JSON.stringify({
            xp: 0,
            streak: 1,
            lastActiveDate: todayStr,
            unlockedBadges: [],
            exploredStats: [],
            soundEnabled: true,
          })
        );
      }
    } catch (e) {
      console.warn('Erreur de lecture du localStorage', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const persistGamification = useCallback(
    (
      nextXp: number,
      nextBadges: string[],
      nextStats: string[],
      nextSound: boolean,
      nextStreak = streak
    ) => {
      try {
        const todayStr = new Date().toISOString().split('T')[0];
        localStorage.setItem(
          GAMIFICATION_STORAGE_KEY,
          JSON.stringify({
            xp: nextXp,
            streak: nextStreak,
            lastActiveDate: todayStr,
            unlockedBadges: nextBadges,
            exploredStats: nextStats,
            soundEnabled: nextSound,
          })
        );
      } catch (e) {
        console.warn('Erreur sauvegarde gamification', e);
      }
    },
    [streak]
  );

  const persistPortfolio = useCallback(
    (nextCash: number, nextPositions: PortfolioPosition[], nextTx: PortfolioTransaction[]) => {
      try {
        localStorage.setItem(
          PORTFOLIO_STORAGE_KEY,
          JSON.stringify({
            cashBalance: nextCash,
            positions: nextPositions,
            transactions: nextTx,
          })
        );
      } catch (e) {
        console.warn('Erreur sauvegarde portfolio', e);
      }
    },
    []
  );

  const unlockBadgeIfEligible = useCallback(
    (badgeId: string, currentBadges: string[], currentXp: number): { badges: string[]; xp: number } => {
      if (currentBadges.includes(badgeId)) {
        return { badges: currentBadges, xp: currentXp };
      }
      const badgeDef = ACHIEVEMENT_BADGES.find((b) => b.id === badgeId);
      const reward = badgeDef?.xpReward ?? 50;
      return {
        badges: [...currentBadges, badgeId],
        xp: currentXp + reward,
      };
    },
    []
  );

  const updateWatchlist = (newList: string[]) => {
    setWatchlist(newList);
    try {
      localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(newList));
    } catch (e) {
      console.warn('Erreur d\'écriture de la watchlist dans localStorage', e);
    }
  };

  const addToWatchlist = (ticker: string) => {
    const upper = ticker.toUpperCase();
    if (!watchlist.includes(upper)) {
      playSound('pop', soundEnabled);
      triggerHaptic(10);
      updateWatchlist([...watchlist, upper]);
    }
  };

  const removeFromWatchlist = (ticker: string) => {
    const upper = ticker.toUpperCase();
    playSound('pop', soundEnabled);
    updateWatchlist(watchlist.filter((item) => item !== upper));
  };

  const toggleWatchlist = (ticker: string) => {
    const upper = ticker.toUpperCase();
    if (watchlist.includes(upper)) {
      removeFromWatchlist(upper);
    } else {
      addToWatchlist(upper);
    }
  };

  const isInWatchlist = (ticker: string) => {
    return watchlist.includes(ticker.toUpperCase());
  };

  const saveQuizAnswer = (assetId: string, letter: string, isCorrect = false) => {
    const updated = { ...quizAnswers, [assetId.toUpperCase()]: letter };
    setQuizAnswers(updated);
    try {
      localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Erreur d\'écriture quiz dans localStorage', e);
    }

    if (isCorrect) {
      playSound('success', soundEnabled);
      triggerHaptic(20);
      let nextXp = xp + 25;
      let nextBadges = unlockedBadges;
      const res = unlockBadgeIfEligible('quiz-master', nextBadges, nextXp);
      nextBadges = res.badges;
      nextXp = res.xp;
      setXp(nextXp);
      setUnlockedBadges(nextBadges);
      persistGamification(nextXp, nextBadges, exploredStats, soundEnabled);
    } else {
      playSound('error', soundEnabled);
    }
  };

  const resetQuizAnswer = (assetId: string) => {
    const updated = { ...quizAnswers };
    delete updated[assetId.toUpperCase()];
    setQuizAnswers(updated);
    try {
      localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('Erreur reset quiz dans localStorage', e);
    }
  };

  const markStatExplored = (statKey: string) => {
    playSound('pop', soundEnabled);
    triggerHaptic(8);
    if (exploredStats.includes(statKey)) return;

    const nextStats = [...exploredStats, statKey];
    let nextXp = xp + 10;
    let nextBadges = unlockedBadges;

    if (nextStats.length >= 3) {
      const res = unlockBadgeIfEligible('stat-explorer', nextBadges, nextXp);
      nextBadges = res.badges;
      nextXp = res.xp;
    }

    setExploredStats(nextStats);
    setXp(nextXp);
    setUnlockedBadges(nextBadges);
    persistGamification(nextXp, nextBadges, nextStats, soundEnabled);
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) playSound('pop', true);
    persistGamification(xp, unlockedBadges, exploredStats, next);
  };

  const buyAsset = (ticker: string, shares: number, price: number) => {
    const upper = ticker.toUpperCase();
    const cost = shares * price;

    if (shares <= 0 || price <= 0) {
      return { ok: false, message: 'Quantité invalide.' };
    }
    if (cost > cashBalance) {
      playSound('error', soundEnabled);
      return { ok: false, message: 'Solde virtuel insuffisant ! Vends une position ou réinitialise ton compte.' };
    }

    const nextCash = Number((cashBalance - cost).toFixed(2));
    const existing = positions.find((p) => p.ticker === upper);
    let nextPositions: PortfolioPosition[];

    if (existing) {
      const totalShares = existing.shares + shares;
      const newAvg = (existing.shares * existing.avgPrice + cost) / totalShares;
      nextPositions = positions.map((p) =>
        p.ticker === upper
          ? { ticker: upper, shares: totalShares, avgPrice: Number(newAvg.toFixed(2)) }
          : p
      );
    } else {
      nextPositions = [...positions, { ticker: upper, shares, avgPrice: Number(price.toFixed(2)) }];
    }

    const tx: PortfolioTransaction = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ticker: upper,
      type: 'BUY',
      shares,
      price,
      timestamp: new Date().toISOString(),
    };
    const nextTx = [tx, ...transactions].slice(0, 30);

    setCashBalance(nextCash);
    setPositions(nextPositions);
    setTransactions(nextTx);
    persistPortfolio(nextCash, nextPositions, nextTx);

    playSound('coin', soundEnabled);
    triggerHaptic(15);

    // Gamification rewards
    let nextXp = xp + 20;
    let nextBadges = unlockedBadges;

    const firstRes = unlockBadgeIfEligible('first-trade', nextBadges, nextXp);
    nextBadges = firstRes.badges;
    nextXp = firstRes.xp;

    if (ASSETS_DATA[upper]?.type === 'ETF') {
      const etfRes = unlockBadgeIfEligible('etf-fan', nextBadges, nextXp);
      nextBadges = etfRes.badges;
      nextXp = etfRes.xp;
    }

    const tikoPos = nextPositions.find((p) => p.ticker === 'TIKO');
    if (tikoPos && tikoPos.shares >= 5) {
      const tikoRes = unlockBadgeIfEligible('tiko-believer', nextBadges, nextXp);
      nextBadges = tikoRes.badges;
      nextXp = tikoRes.xp;
    }

    setXp(nextXp);
    setUnlockedBadges(nextBadges);
    persistGamification(nextXp, nextBadges, exploredStats, soundEnabled);

    return { ok: true, message: `Achat virtuel de ${shares} ${upper} exécuté !` };
  };

  const sellAsset = (ticker: string, shares: number, price: number) => {
    const upper = ticker.toUpperCase();
    const existing = positions.find((p) => p.ticker === upper);

    if (!existing || existing.shares < shares) {
      playSound('error', soundEnabled);
      return { ok: false, message: `Tu ne détiens pas assez de parts de ${upper}.` };
    }

    const proceeds = shares * price;
    const nextCash = Number((cashBalance + proceeds).toFixed(2));
    const remaining = existing.shares - shares;

    const nextPositions =
      remaining <= 0
        ? positions.filter((p) => p.ticker !== upper)
        : positions.map((p) => (p.ticker === upper ? { ...p, shares: remaining } : p));

    const tx: PortfolioTransaction = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ticker: upper,
      type: 'SELL',
      shares,
      price,
      timestamp: new Date().toISOString(),
    };
    const nextTx = [tx, ...transactions].slice(0, 30);

    setCashBalance(nextCash);
    setPositions(nextPositions);
    setTransactions(nextTx);
    persistPortfolio(nextCash, nextPositions, nextTx);

    playSound('coin', soundEnabled);
    triggerHaptic(15);

    return { ok: true, message: `Vente virtuelle de ${shares} ${upper} enregistrée !` };
  };

  const resetPortfolio = () => {
    setCashBalance(INITIAL_CASH);
    setPositions([]);
    setTransactions([]);
    persistPortfolio(INITIAL_CASH, [], []);
    playSound('pop', soundEnabled);
  };

  return (
    <WatchlistContext.Provider
      value={{
        watchlist,
        addToWatchlist,
        removeFromWatchlist,
        toggleWatchlist,
        isInWatchlist,
        quizAnswers,
        saveQuizAnswer,
        resetQuizAnswer,
        isLoaded,
        cashBalance,
        positions,
        transactions,
        buyAsset,
        sellAsset,
        resetPortfolio,
        xp,
        streak,
        unlockedBadges,
        exploredStats,
        markStatExplored,
        soundEnabled,
        toggleSound,
        liveQuotes,
        isOnboardingOpen,
        setIsOnboardingOpen,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  const context = useContext(WatchlistContext);
  if (!context) {
    throw new Error('useWatchlist must be used within a WatchlistProvider');
  }
  return context;
}
