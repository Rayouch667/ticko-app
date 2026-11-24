'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ASSETS_DATA } from '@/data/assetsData';
import { useWatchlist } from '@/context/WatchlistContext';
import { Swords, Snowflake, ThermometerSun, Trophy, ArrowRight } from 'lucide-react';
import { playSound, triggerHaptic } from '@/lib/sound';

export function PipLabWidget() {
  const { liveQuotes, soundEnabled } = useWatchlist();
  const [activeTool, setActiveTool] = useState<'PULSE' | 'DUEL' | 'SNOWBALL'>('PULSE');

  // Duel 1v1 state
  const [leftTicker, setLeftTicker] = useState<string>('GOOGL');
  const [rightTicker, setRightTicker] = useState<string>('MSFT');

  // Snowball Compound Interest Simulator state
  const [monthlyAmount, setMonthlyAmount] = useState<number>(150);
  const [years, setYears] = useState<number>(20);
  const annualReturn = 0.09; // 9% historical average

  const allAssets = useMemo(() => Object.values(ASSETS_DATA), []);

  // 1. Live Market Pulse computation
  const marketPulse = useMemo(() => {
    const items = allAssets.map((a) => {
      const live = liveQuotes[a.id];
      return {
        id: a.id,
        name: a.name,
        avatarLetter: a.avatarLetter,
        avatarColor: a.avatarColor,
        delta: live?.dailyDelta ?? a.dailyDelta,
      };
    });

    const bulls = items.filter((i) => i.delta >= 0);
    const bullPct = Math.round((bulls.length / Math.max(1, items.length)) * 100);
    const sorted = [...items].sort((a, b) => b.delta - a.delta);
    const topMover = sorted[0];

    let weatherLabel = '🌤️ Courants Mixtes';
    let weatherBg = 'bg-[#FFF9E6] text-[#8F6400] border-[#FFC800]';
    if (bullPct >= 65) {
      weatherLabel = '☀️ Banquise Euphorique';
      weatherBg = 'bg-[#EEFBE6] text-[#46A302] border-[#58CC02]';
    } else if (bullPct <= 35) {
      weatherLabel = '❄️ Tempête Polaire';
      weatherBg = 'bg-[#FFEDED] text-[#D93636] border-[#FF4B4B]';
    }

    return {
      bullPct,
      bearPct: 100 - bullPct,
      bullCount: bulls.length,
      bearCount: items.length - bulls.length,
      topMover,
      weatherLabel,
      weatherBg,
    };
  }, [allAssets, liveQuotes]);

  // 2. Duel 1v1 comparison computation
  const duelData = useMemo(() => {
    const left = ASSETS_DATA[leftTicker] || ASSETS_DATA.GOOGL;
    const right = ASSETS_DATA[rightTicker] || ASSETS_DATA.MSFT;

    const left1Y = left.timeframes['1A'].delta;
    const right1Y = right.timeframes['1A'].delta;

    const left5Y = left.timeframes['5A'].delta;
    const right5Y = right.timeframes['5A'].delta;

    const leftFirstStat = Object.values(left.stats)[0];
    const rightFirstStat = Object.values(right.stats)[0];

    const leftSecondStat = Object.values(left.stats)[1];
    const rightSecondStat = Object.values(right.stats)[1];

    let leftScore = 0;
    let rightScore = 0;
    if (left1Y >= right1Y) leftScore++;
    else rightScore++;
    if (left5Y >= right5Y) leftScore++;
    else rightScore++;

    return {
      left,
      right,
      left1Y,
      right1Y,
      left5Y,
      right5Y,
      leftFirstStat,
      rightFirstStat,
      leftSecondStat,
      rightSecondStat,
      winner: leftScore > rightScore ? left : rightScore > leftScore ? right : null,
    };
  }, [leftTicker, rightTicker]);

  // 3. Snowball calculation
  const snowball = useMemo(() => {
    const months = years * 12;
    const monthlyRate = annualReturn / 12;
    const totalInvested = monthlyAmount * months;
    const futureValue =
      monthlyAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);
    const interestEarned = Math.max(0, futureValue - totalInvested);
    const investedPct = Math.round((totalInvested / Math.max(1, futureValue)) * 100);

    return {
      totalInvested: Math.round(totalInvested),
      futureValue: Math.round(futureValue),
      interestEarned: Math.round(interestEarned),
      investedPct,
      interestPct: 100 - investedPct,
      multiplier: (futureValue / Math.max(1, totalInvested)).toFixed(1),
    };
  }, [monthlyAmount, years]);

  const switchTool = (tool: 'PULSE' | 'DUEL' | 'SNOWBALL') => {
    playSound('pop', soundEnabled);
    triggerHaptic(8);
    setActiveTool(tool);
  };

  return (
    <section className="bg-white rounded-3xl border-2 border-tiko-border border-b-4 border-b-tiko-shadow p-4 space-y-3.5 shadow-sm">
      {/* Mini Tool Switcher Tabs */}
      <div className="grid grid-cols-3 gap-1.5 bg-[#F7F7F5] p-1 rounded-2xl border-2 border-tiko-border">
        <button
          onClick={() => switchTool('PULSE')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl font-black text-[11px] sm:text-xs transition-all cursor-pointer ${
            activeTool === 'PULSE'
              ? 'bg-white text-tiko-text border-2 border-tiko-border border-b-3 shadow-sm'
              : 'text-tiko-muted hover:text-tiko-text'
          }`}
        >
          <ThermometerSun className="w-3.5 h-3.5 text-[#FF9600]" />
          <span>Météo</span>
        </button>

        <button
          onClick={() => switchTool('DUEL')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl font-black text-[11px] sm:text-xs transition-all cursor-pointer ${
            activeTool === 'DUEL'
              ? 'bg-[#1CB0F6] text-white border-2 border-tiko-border border-b-3 shadow-sm'
              : 'text-tiko-muted hover:text-tiko-text'
          }`}
        >
          <Swords className="w-3.5 h-3.5" />
          <span>Duel 1v1</span>
        </button>

        <button
          onClick={() => switchTool('SNOWBALL')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl font-black text-[11px] sm:text-xs transition-all cursor-pointer ${
            activeTool === 'SNOWBALL'
              ? 'bg-[#58CC02] text-white border-2 border-tiko-border border-b-3 shadow-sm'
              : 'text-tiko-muted hover:text-tiko-text'
          }`}
        >
          <Snowflake className="w-3.5 h-3.5" />
          <span>Simuler</span>
        </button>
      </div>

      {/* ==================== TOOL 1: MÉTÉO DE LA BANQUISE (MARKET PULSE) ==================== */}
      {activeTool === 'PULSE' && (
        <div className="space-y-3 animate-[fadeIn_0.15s_ease-out]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-fredoka font-black text-sm text-tiko-text">
                Thermomètre des Marchés
              </h3>
              <span className="text-[11px] font-bold text-tiko-muted">
                Tendance globale des 12 actifs suivis
              </span>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full border-2 text-[11px] font-black ${marketPulse.weatherBg}`}
            >
              {marketPulse.weatherLabel}
            </span>
          </div>

          {/* Bulls vs Bears Tug-of-War Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-black">
              <span className="text-[#46A302]">
                🟢 {marketPulse.bullCount} en hausse ({marketPulse.bullPct}%)
              </span>
              <span className="text-[#D93636]">
                {marketPulse.bearCount} en baisse ({marketPulse.bearPct}%) 🔴
              </span>
            </div>
            <div className="w-full h-3.5 rounded-full border-2 border-tiko-border overflow-hidden flex bg-[#FF4B4B]">
              <div
                className="h-full bg-[#58CC02] transition-all duration-500 border-r-2 border-tiko-border"
                style={{ width: `${marketPulse.bullPct}%` }}
              />
            </div>
          </div>

          {/* Top Mover Spotlight */}
          {marketPulse.topMover && (
            <Link
              href={`/asset/${marketPulse.topMover.id}`}
              className="flex items-center justify-between p-2.5 rounded-2xl bg-[#F7F7F5] border-2 border-tiko-border hover:bg-slate-100 transition-colors"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-black uppercase px-2 py-0.5 rounded-lg bg-[#FFC800] border border-tiko-border">
                  🔥 Top du jour
                </span>
                <span className="font-fredoka font-black text-xs sm:text-sm text-tiko-text">
                  ${marketPulse.topMover.id} ({marketPulse.topMover.name})
                </span>
              </div>
              <div className="flex items-center gap-1 font-mono font-black text-xs text-[#46A302]">
                <span>
                  {marketPulse.topMover.delta >= 0 ? '+' : ''}
                  {marketPulse.topMover.delta.toFixed(2)}%
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          )}
        </div>
      )}

      {/* ==================== TOOL 2: DUEL 1V1 (ASSET COMPARATOR) ==================== */}
      {activeTool === 'DUEL' && (
        <div className="space-y-3 animate-[fadeIn_0.15s_ease-out]">
          {/* Selectors */}
          <div className="grid grid-cols-7 items-center gap-2">
            <select
              value={leftTicker}
              onChange={(e) => {
                playSound('pop', soundEnabled);
                setLeftTicker(e.target.value);
              }}
              className="col-span-3 bg-[#E5F6FD] border-2 border-b-3 border-tiko-border rounded-xl px-2.5 py-2 font-fredoka font-black text-xs text-tiko-text focus:outline-none cursor-pointer"
            >
              {allAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.avatarLetter} ${a.id}
                </option>
              ))}
            </select>

            <div className="col-span-1 flex justify-center">
              <span className="w-7 h-7 rounded-full bg-[#FFC800] border-2 border-tiko-border flex items-center justify-center font-fredoka font-black text-[10px]">
                VS
              </span>
            </div>

            <select
              value={rightTicker}
              onChange={(e) => {
                playSound('pop', soundEnabled);
                setRightTicker(e.target.value);
              }}
              className="col-span-3 bg-[#FFF9E6] border-2 border-b-3 border-tiko-border rounded-xl px-2.5 py-2 font-fredoka font-black text-xs text-tiko-text focus:outline-none cursor-pointer"
            >
              {allAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.avatarLetter} ${a.id}
                </option>
              ))}
            </select>
          </div>

          {/* Comparison Rows */}
          <div className="space-y-2 bg-[#F7F7F5] rounded-2xl border-2 border-tiko-border p-3 text-xs">
            {/* Round 1: 1 Year Perf */}
            <div className="grid grid-cols-3 items-center text-center">
              <span
                className={`font-mono font-black ${
                  duelData.left1Y >= duelData.right1Y ? 'text-[#46A302] underline' : 'text-tiko-muted'
                }`}
              >
                {duelData.left1Y >= 0 ? '+' : ''}
                {duelData.left1Y}%
              </span>
              <span className="text-[10px] font-black uppercase text-tiko-muted">
                Perf. 1 An
              </span>
              <span
                className={`font-mono font-black ${
                  duelData.right1Y >= duelData.left1Y ? 'text-[#46A302] underline' : 'text-tiko-muted'
                }`}
              >
                {duelData.right1Y >= 0 ? '+' : ''}
                {duelData.right1Y}%
              </span>
            </div>

            {/* Round 2: 5 Year Perf */}
            <div className="grid grid-cols-3 items-center text-center border-t border-slate-200 pt-1.5">
              <span
                className={`font-mono font-black ${
                  duelData.left5Y >= duelData.right5Y ? 'text-[#46A302] underline' : 'text-tiko-muted'
                }`}
              >
                +{duelData.left5Y}%
              </span>
              <span className="text-[10px] font-black uppercase text-tiko-muted">
                Perf. 5 Ans
              </span>
              <span
                className={`font-mono font-black ${
                  duelData.right5Y >= duelData.left5Y ? 'text-[#46A302] underline' : 'text-tiko-muted'
                }`}
              >
                +{duelData.right5Y}%
              </span>
            </div>

            {/* Round 3: First Ratio (P/E or MER) */}
            <div className="grid grid-cols-3 items-center text-center border-t border-slate-200 pt-1.5">
              <span className="font-mono font-black text-tiko-text">
                {duelData.leftFirstStat?.value || '-'}
              </span>
              <span className="text-[10px] font-black uppercase text-tiko-muted">
                P/E ou Frais
              </span>
              <span className="font-mono font-black text-tiko-text">
                {duelData.rightFirstStat?.value || '-'}
              </span>
            </div>

            {/* Round 4: Second Ratio (Margin or Yield) */}
            <div className="grid grid-cols-3 items-center text-center border-t border-slate-200 pt-1.5">
              <span className="font-mono font-black text-tiko-text">
                {duelData.leftSecondStat?.value || '-'}
              </span>
              <span className="text-[10px] font-black uppercase text-tiko-muted">
                Marge / Div.
              </span>
              <span className="font-mono font-black text-tiko-text">
                {duelData.rightSecondStat?.value || '-'}
              </span>
            </div>
          </div>

          {/* Verdict banner */}
          <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#EEFBE6] border-2 border-tiko-border text-xs font-black text-[#46A302]">
            <span className="flex items-center gap-1.5">
              <Trophy className="w-4 h-4" />
              <span>
                Dynamique :{' '}
                {duelData.winner ? `$${duelData.winner.id} mène aux points !` : 'Égalité parfaite !'}
              </span>
            </span>
            {duelData.winner && (
              <Link href={`/asset/${duelData.winner.id}`} className="underline">
                Voir fiche →
              </Link>
            )}
          </div>
        </div>
      )}

      {/* ==================== TOOL 3: SIMULATEUR BOULE DE NEIGE ==================== */}
      {activeTool === 'SNOWBALL' && (
        <div className="space-y-3 animate-[fadeIn_0.15s_ease-out]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-fredoka font-black text-sm text-tiko-text">
                ❄️ Simulateur Boule de Neige
              </h3>
              <span className="text-[11px] font-bold text-tiko-muted">
                Intérêts composés à 9%/an (moyenne bourse)
              </span>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#EEFBE6] border-2 border-tiko-border font-mono font-black text-xs text-[#46A302]">
              ×{snowball.multiplier}
            </span>
          </div>

          {/* Amount Pills */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-black">
              <span className="text-tiko-muted">Épargne mensuelle :</span>
              <span className="font-mono text-tiko-text">{monthlyAmount} $ / mois</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[50, 150, 300, 500].map((amt) => (
                <button
                  key={amt}
                  onClick={() => {
                    playSound('pop', soundEnabled);
                    setMonthlyAmount(amt);
                  }}
                  className={`py-1.5 rounded-xl font-mono font-black text-xs border-2 transition-all cursor-pointer ${
                    monthlyAmount === amt
                      ? 'bg-[#1CB0F6] text-white border-tiko-border border-b-3'
                      : 'bg-[#F7F7F5] text-tiko-text border-tiko-border'
                  }`}
                >
                  {amt}$
                </button>
              ))}
            </div>
          </div>

          {/* Horizon Pills */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-black">
              <span className="text-tiko-muted">Horizon de temps :</span>
              <span className="font-mono text-tiko-text">{years} ans</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[10, 20, 30].map((yr) => (
                <button
                  key={yr}
                  onClick={() => {
                    playSound('pop', soundEnabled);
                    setYears(yr);
                  }}
                  className={`py-1.5 rounded-xl font-mono font-black text-xs border-2 transition-all cursor-pointer ${
                    years === yr
                      ? 'bg-[#FFC800] text-tiko-text border-tiko-border border-b-3'
                      : 'bg-[#F7F7F5] text-tiko-text border-tiko-border'
                  }`}
                >
                  {yr} ans
                </button>
              ))}
            </div>
          </div>

          {/* Result card */}
          <div className="p-3 rounded-2xl bg-[#F7F7F5] border-2 border-tiko-border space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-black text-tiko-muted">Capital final estimé :</span>
              <span className="font-fredoka font-black text-xl text-[#46A302] font-mono">
                {snowball.futureValue.toLocaleString('fr-FR')} $
              </span>
            </div>

            {/* Stacked Visual Bar: Pocket vs Compound Magic */}
            <div className="w-full h-3.5 rounded-full border-2 border-tiko-border overflow-hidden flex bg-[#58CC02]">
              <div
                className="h-full bg-[#1CB0F6] transition-all duration-500 border-r-2 border-tiko-border"
                style={{ width: `${snowball.investedPct}%` }}
              />
            </div>

            <div className="flex justify-between text-[11px] font-black">
              <span className="text-[#1899D6]">
                🔵 Versé : {snowball.totalInvested.toLocaleString('fr-FR')} $
              </span>
              <span className="text-[#46A302]">
                🟢 Intérêts : +{snowball.interestEarned.toLocaleString('fr-FR')} $
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
