'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PipMascotSvg } from '@/components/mascot/PipMascot';
import { Search, Star, TrendingUp } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playSound, triggerHaptic } from '@/lib/sound';
import { useWatchlist } from '@/context/WatchlistContext';

const ONBOARDING_STORAGE_KEY = 'ticko_onboarding_done';

interface OnboardingTourProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

const springConfig = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 25,
};

export function OnboardingTour({ forceOpen = false, onClose }: OnboardingTourProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);
  const { soundEnabled, setIsOnboardingOpen } = useWatchlist();

  // Step 2 sub-animations: typing "TIKO" and starring the card
  const [typedText, setTypedText] = useState('');
  const [isStarred, setIsStarred] = useState(false);

  // Step 3 sub-animation: simulated click on P/E ratio card
  const [metricClicked, setMetricClicked] = useState(false);

  useEffect(() => {
    setIsOnboardingOpen(isOpen);
    return () => setIsOnboardingOpen(false);
  }, [isOpen, setIsOnboardingOpen]);

  useEffect(() => {
    if (forceOpen) {
      setStep(0);
      setIsOpen(true);
      return;
    }
    try {
      const done = localStorage.getItem(ONBOARDING_STORAGE_KEY);
      if (!done) {
        setIsOpen(true);
      }
    } catch {
      // ignore
    }
  }, [forceOpen]);

  // Step-specific automated micro-sequences
  useEffect(() => {
    if (!isOpen) return;

    if (step === 1) {
      setTypedText('');
      setIsStarred(false);
      const word = 'TIKO';
      const timers: NodeJS.Timeout[] = [];

      word.split('').forEach((_, i) => {
        timers.push(
          setTimeout(() => {
            setTypedText(word.slice(0, i + 1));
          }, 220 + i * 140)
        );
      });

      timers.push(
        setTimeout(() => {
          setIsStarred(true);
        }, 1250)
      );

      return () => timers.forEach(clearTimeout);
    }

    if (step === 2) {
      setMetricClicked(false);
      const t = setTimeout(() => {
        setMetricClicked(true);
      }, 1150);
      return () => clearTimeout(t);
    }
  }, [step, isOpen]);

  const completeOnboarding = (withConfetti = false) => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
      if (withConfetti) {
        confetti({
          particleCount: 55,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#58CC02', '#1CB0F6', '#FFC800'],
        });
      }
    } catch {
      // ignore
    }
    playSound(withConfetti ? 'success' : 'pop', soundEnabled);
    triggerHaptic(18);
    setIsOpen(false);
    if (onClose) onClose();
  };

  const handleNext = () => {
    playSound('pop', soundEnabled);
    triggerHaptic(10);
    if (step < 4) {
      setStep((s) => s + 1);
    } else {
      completeOnboarding(true);
    }
  };

  if (!isOpen) return null;

  const buttonConfigs = [
    { label: "C'est parti ! →", bg: 'bg-[#1CB0F6] hover:bg-[#1899D6]' },
    { label: 'Ouvrir la fiche $TIKO →', bg: 'bg-[#1CB0F6] hover:bg-[#1899D6]' },
    { label: 'Voir les 3 étages →', bg: 'bg-[#1CB0F6] hover:bg-[#1899D6]' },
    { label: 'Presque prêt ! →', bg: 'bg-[#1CB0F6] hover:bg-[#1899D6]' },
    { label: 'Explorer Ticko 🚀', bg: 'bg-[#58CC02] hover:bg-[#46A302]' },
  ];

  const currentBtn = buttonConfigs[step];

  return (
    <div className="fixed inset-0 z-[100] bg-[#F7F7F5] flex flex-col justify-between overflow-y-auto select-none">
      {/* Conteneur centré mobile-first (max-w-[480px]) */}
      <div className="w-full max-w-[480px] min-h-screen mx-auto flex flex-col justify-between p-5 sm:p-6">
        {/* ==================== TOP BAR: 5 SEGMENTED PROGRESS BARS + PASSER ==================== */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-fredoka font-black text-lg text-[#1E293B] tracking-tight">
                Ticko<span className="text-[#FFC800]">.</span>
              </span>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#FFF9E6] border border-[#1E293B] text-[#1E293B]">
                Étape {step + 1}/5
              </span>
            </div>

            <button
              onClick={() => completeOnboarding(false)}
              className="px-3 py-1.5 rounded-xl bg-white text-[#1E293B] font-black text-xs border-2 border-b-3 border-[#1E293B] active:translate-y-0.5 transition-all cursor-pointer"
            >
              Passer ✕
            </button>
          </div>

          {/* 5 Segmented Progress Bars (Stories / Duolingo style) */}
          <div className="grid grid-cols-5 gap-1.5">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div
                key={idx}
                className="h-2.5 rounded-full bg-slate-200 border-2 border-[#1E293B] overflow-hidden"
              >
                <motion.div
                  initial={false}
                  animate={{
                    width: idx < step ? '100%' : idx === step ? '100%' : '0%',
                    backgroundColor: idx <= step ? '#58CC02' : '#E2E8F0',
                  }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="h-full"
                />
              </div>
            ))}
          </div>
        </div>

        {/* ==================== CENTER STAGE: ANIMATED STEP SCENES ==================== */}
        <div className="flex-1 flex flex-col justify-center py-4">
          <AnimatePresence mode="wait">
            {/* -------------------- ÉTAPE 1 : L'ARRIVÉE DE PIP -------------------- */}
            {step === 0 && (
              <motion.div
                key="step-0"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={springConfig}
                className="flex flex-col items-center text-center space-y-5"
              >
                <motion.div
                  initial={{ scale: 0.5, rotate: -8 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                  className="w-36 h-36 rounded-3xl bg-[#E5F6FD] border-2 border-b-4 border-[#1E293B] flex items-center justify-center shadow-3d relative"
                >
                  <PipMascotSvg mood="neutral" size={122} />
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.25, type: 'spring', stiffness: 400, damping: 15 }}
                    className="absolute -top-3 -right-3 px-2.5 py-1 rounded-full bg-[#FFC800] border-2 border-[#1E293B] font-fredoka font-black text-xs text-[#1E293B] shadow-3d-sm"
                  >
                    👋 Salut !
                  </motion.span>
                </motion.div>

                {/* Bulle de dialogue tactile */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ delay: 0.12, ...springConfig }}
                  className="w-full bg-white rounded-3xl border-2 border-b-4 border-[#1E293B] p-5 text-left relative shadow-sm"
                >
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#1899D6] font-fredoka">
                      Pip • Ton Compagnon Bourse
                    </span>
                    <span className="w-2 h-2 rounded-full bg-[#58CC02] animate-pulse" />
                  </div>
                  <p className="text-sm sm:text-base font-extrabold text-[#1E293B] leading-relaxed">
                    « Salut ! Moi c&apos;est <strong>Pip</strong>. Je veux comprendre la bourse sans me faire avoir par le jargon ou les promesses miracles. On teste ensemble ? »
                  </p>
                </motion.div>
              </motion.div>
            )}

            {/* -------------------- ÉTAPE 2 : EXPLORER & WATCHLIST -------------------- */}
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={springConfig}
                className="space-y-4"
              >
                {/* Simulated UI container */}
                <div className="bg-white/70 rounded-3xl border-2 border-dashed border-[#1E293B]/40 p-4 space-y-3">
                  {/* Animated Search Bar */}
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={springConfig}
                    className="bg-white border-2 border-b-4 border-[#1E293B] rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5"
                  >
                    <Search className="w-4 h-4 text-[#1CB0F6] stroke-[2.5]" />
                    <span className="font-mono font-black text-sm text-[#1E293B] tracking-wide">
                      {typedText}
                    </span>
                    <span className="w-0.5 h-4 bg-[#1CB0F6] animate-pulse" />
                  </motion.div>

                  {/* Simulated $TIKO Asset Card sliding from bottom */}
                  <motion.div
                    initial={{ opacity: 0, y: 32, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 0.65, ...springConfig }}
                    className="bg-[#FFF9E6] rounded-2xl border-2 border-b-4 border-[#1E293B] p-3.5 flex items-center justify-between gap-2 shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-[#1CB0F6] border-2 border-[#1E293B] flex items-center justify-center text-xl shadow-3d-sm">
                        🐧
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-fredoka font-black text-base text-[#1E293B]">
                            $TIKO
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-[#FFC800] border-2 border-[#1E293B] text-[10px] font-black uppercase">
                            DÉMO
                          </span>
                        </div>
                        <span className="text-xs font-extrabold text-slate-500 block">
                          Ticko Icebergs & Co.
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <div className="text-right">
                        <span className="font-mono font-black text-sm text-[#1E293B] block">
                          42.80 $
                        </span>
                        <span className="inline-block px-2 py-0.5 rounded-lg bg-[#EEFBE6] border border-[#1E293B] text-[#46A302] text-[11px] font-black">
                          ▲ +14.2%
                        </span>
                      </div>

                      {/* Star pop animation */}
                      <motion.div
                        animate={
                          isStarred
                            ? { scale: [1, 1.45, 1], rotate: [0, 15, -10, 0] }
                            : { scale: 1, rotate: 0 }
                        }
                        transition={{ type: 'tween', duration: 0.45, ease: 'easeInOut' }}
                        className="p-2 rounded-xl bg-white border-2 border-[#1E293B]"
                      >
                        <Star
                          className={`w-5 h-5 transition-colors ${
                            isStarred
                              ? 'fill-[#FFC800] text-[#FFC800] stroke-[#1E293B]'
                              : 'text-slate-400'
                          }`}
                        />
                      </motion.div>
                    </div>
                  </motion.div>
                </div>

                {/* Pip dialogue box (curious) */}
                <div className="bg-white rounded-2xl border-2 border-b-4 border-[#1E293B] p-3.5 flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-2xl bg-[#FFF9E6] border-2 border-b-4 border-[#1E293B] flex items-center justify-center flex-shrink-0">
                    <PipMascotSvg mood="curious" size={60} />
                  </div>
                  <p className="text-xs sm:text-sm font-extrabold text-[#1E293B] leading-snug">
                    « Tout commence ici : cherche n&apos;importe quelle action, un ETF ou notre titre d&apos;entraînement <strong>$TIKO</strong>, et épingle-le dans ta Watchlist. »
                  </p>
                </div>
              </motion.div>
            )}

            {/* -------------------- ÉTAPE 3 : GRAPHIQUE & HISTORIQUE RATIO -------------------- */}
            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={springConfig}
                className="space-y-4"
              >
                {/* Simulated Chart + Stat Card Container */}
                <div className="space-y-2.5">
                  {/* Simulated Top Chart */}
                  <div
                    className={`bg-white rounded-2xl border-2 border-b-4 p-3.5 transition-colors duration-300 ${
                      metricClicked ? 'border-[#1CB0F6]' : 'border-[#1E293B]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <span className="text-[11px] font-extrabold text-slate-500 block">
                          {metricClicked ? 'Ratio sélectionné' : 'Ticko Icebergs ($TIKO)'}
                        </span>
                        <span className="font-fredoka font-black text-xl text-[#1E293B] font-mono">
                          {metricClicked ? '24.5x' : '42.80 $'}
                        </span>
                      </div>

                      <AnimatePresence mode="wait">
                        {metricClicked ? (
                          <motion.div
                            key="badge-pe"
                            initial={{ opacity: 0, scale: 0.85 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-1.5 bg-[#E5F6FD] border-2 border-[#1CB0F6] rounded-xl px-2.5 py-1"
                          >
                            <span className="text-[10px] font-black text-[#1899D6]">
                              📊 Historique P/E (5 ans)
                            </span>
                            <span className="text-[10px] font-black bg-white border border-[#1E293B] rounded-lg px-1.5 py-0.5 text-[#1E293B]">
                              ← Prix de l&apos;action
                            </span>
                          </motion.div>
                        ) : (
                          <motion.span
                            key="badge-price"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="px-2.5 py-1 rounded-xl bg-[#EEFBE6] border-2 border-[#1E293B] text-[#46A302] text-xs font-black"
                          >
                            ▲ +14.2%
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Curve morphing between Price and 5-year P/E */}
                    <div className="h-24 w-full">
                      <svg viewBox="0 0 300 85" className="w-full h-full overflow-visible">
                        <line
                          x1="0"
                          y1="72"
                          x2="300"
                          y2="72"
                          stroke="#E2E8F0"
                          strokeWidth="1.5"
                          strokeDasharray="4 4"
                        />
                        {!metricClicked ? (
                          <motion.path
                            key="price-curve"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.6 }}
                            d="M 10 64 C 60 58, 95 40, 145 44 C 195 48, 235 18, 290 14"
                            fill="none"
                            stroke="#58CC02"
                            strokeWidth="4"
                            strokeLinecap="round"
                          />
                        ) : (
                          <motion.path
                            key="pe-curve"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 0.55 }}
                            d="M 10 22 C 70 28, 120 52, 185 45 C 230 40, 260 32, 290 35"
                            fill="none"
                            stroke="#1CB0F6"
                            strokeWidth="4"
                            strokeLinecap="round"
                          />
                        )}
                      </svg>
                    </div>

                    <div className="flex justify-between text-[10px] font-black text-slate-400 pt-1">
                      {metricClicked
                        ? ['2022', '2023', '2024', '2025', '2026'].map((y) => <span key={y}>{y}</span>)
                        : ['Lun', 'Mar', 'Mer', 'Jeu', 'Auj.'].map((d) => <span key={d}>{d}</span>)}
                    </div>
                  </div>

                  {/* Simulated P/E Ratio Stat Card sliding from bottom and lighting up in #1CB0F6 */}
                  <motion.div
                    initial={{ opacity: 0, y: 24, scale: 0.96 }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: metricClicked ? 1.02 : 1,
                    }}
                    whileTap={{ scale: 0.97 }}
                    transition={springConfig}
                    onClick={() => setMetricClicked((v) => !v)}
                    className={`rounded-2xl border-2 border-b-4 p-3.5 flex items-center justify-between cursor-pointer transition-colors ${
                      metricClicked
                        ? 'bg-[#E5F6FD] border-[#1CB0F6] border-b-[#1899D6]'
                        : 'bg-white border-[#1E293B]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl p-1.5 rounded-xl bg-white border-2 border-[#1E293B]">
                        🏷️
                      </span>
                      <div>
                        <span className="text-xs font-extrabold text-slate-500 block">
                          P/E Ratio
                        </span>
                        <span className="font-fredoka font-black text-lg text-[#1E293B]">
                          24.5x
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-black border-2 ${
                        metricClicked
                          ? 'bg-[#1CB0F6] text-white border-[#1E293B]'
                          : 'bg-slate-100 text-[#1E293B] border-[#1E293B]'
                      }`}
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>{metricClicked ? 'Affiché en haut' : 'Toucher'}</span>
                    </span>
                  </motion.div>
                </div>

                {/* Pip dialogue box (bullish) */}
                <div className="bg-white rounded-2xl border-2 border-b-4 border-[#1E293B] p-3.5 flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-2xl bg-[#EEFBE6] border-2 border-b-4 border-[#1E293B] flex items-center justify-center flex-shrink-0">
                    <PipMascotSvg mood="bullish" size={60} />
                  </div>
                  <p className="text-xs sm:text-sm font-extrabold text-[#1E293B] leading-snug">
                    « Un chiffre seul ne veut rien dire. Touche une carte de statistique pour voir son évolution dans le temps directement sur le graphique ! »
                  </p>
                </div>
              </motion.div>
            )}

            {/* -------------------- ÉTAPE 4 : LA MÉTHODE EN 3 ÉTAGES -------------------- */}
            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={springConfig}
                className="space-y-4"
              >
                {/* Staggered 3 Tiers Cards */}
                <motion.div
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: {},
                    visible: {
                      transition: {
                        staggerChildren: 0.18,
                      },
                    },
                  }}
                  className="space-y-2.5"
                >
                  {/* Tier 1: En clair */}
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 20, scale: 0.95 },
                      visible: { opacity: 1, y: 0, scale: 1, transition: springConfig },
                    }}
                    className="bg-white rounded-2xl border-2 border-b-4 border-[#1E293B] p-3.5 flex items-start gap-3"
                  >
                    <span className="px-2.5 py-1 rounded-xl bg-[#E5F6FD] border-2 border-[#1E293B] font-fredoka font-black text-xs text-[#1899D6] flex-shrink-0">
                      💡 1. En clair
                    </span>
                    <p className="text-xs font-extrabold text-[#1E293B] leading-snug">
                      La traduction simple en 1 phrase du quotidien, zéro jargon financier.
                    </p>
                  </motion.div>

                  {/* Tier 2: Le contexte */}
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 20, scale: 0.95 },
                      visible: { opacity: 1, y: 0, scale: 1, transition: springConfig },
                    }}
                    className="bg-white rounded-2xl border-2 border-b-4 border-[#1E293B] p-3.5 flex items-start gap-3"
                  >
                    <span className="px-2.5 py-1 rounded-xl bg-[#EEFBE6] border-2 border-[#1E293B] font-fredoka font-black text-xs text-[#46A302] flex-shrink-0">
                      📊 2. Le contexte
                    </span>
                    <p className="text-xs font-extrabold text-[#1E293B] leading-snug">
                      Ce que ça dit de l&apos;entreprise comparé à ses concurrents et au marché.
                    </p>
                  </motion.div>

                  {/* Tier 3: La nuance */}
                  <motion.div
                    variants={{
                      hidden: { opacity: 0, y: 20, scale: 0.95 },
                      visible: { opacity: 1, y: 0, scale: 1, transition: springConfig },
                    }}
                    className="bg-[#FFF9E6] rounded-2xl border-2 border-b-4 border-[#1E293B] p-3.5 flex items-start gap-3"
                  >
                    <span className="px-2.5 py-1 rounded-xl bg-[#FFC800] border-2 border-[#1E293B] font-fredoka font-black text-xs text-[#1E293B] flex-shrink-0">
                      ⚠️ 3. La nuance
                    </span>
                    <p className="text-xs font-extrabold text-[#1E293B] leading-snug">
                      Les limites du chiffre et les pièges classiques à éviter.
                    </p>
                  </motion.div>
                </motion.div>

                {/* Pip dialogue box (curious) */}
                <div className="bg-white rounded-2xl border-2 border-b-4 border-[#1E293B] p-3.5 flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-2xl bg-[#FFF9E6] border-2 border-b-4 border-[#1E293B] flex items-center justify-center flex-shrink-0">
                    <PipMascotSvg mood="curious" size={60} />
                  </div>
                  <p className="text-xs sm:text-sm font-extrabold text-[#1E293B] leading-snug">
                    « Chaque statistique est décodée en 3 niveaux. Pas de raccourcis simplistes : je te montre aussi ce qui peut tromper les débutants. »
                  </p>
                </div>
              </motion.div>
            )}

            {/* -------------------- ÉTAPE 5 : LANCEMENT -------------------- */}
            {step === 4 && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={springConfig}
                className="flex flex-col items-center text-center space-y-5"
              >
                {/* Pip Bullish + Floating Badges */}
                <div className="relative py-3 flex flex-col items-center">
                  <motion.div
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                    className="w-36 h-36 rounded-3xl bg-[#EEFBE6] border-2 border-b-4 border-[#1E293B] flex items-center justify-center shadow-3d relative"
                  >
                    <PipMascotSvg mood="bullish" size={122} />

                    {/* Green upward arrow badge */}
                    <motion.div
                      initial={{ scale: 0, rotate: -20 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.2, type: 'spring', stiffness: 350 }}
                      className="absolute -top-3 -right-3 w-10 h-10 rounded-2xl bg-[#58CC02] border-2 border-[#1E293B] flex items-center justify-center text-white shadow-3d-sm"
                    >
                      <TrendingUp className="w-5 h-5 stroke-[3]" />
                    </motion.div>
                  </motion.div>

                  {/* 2 Floating Mini-Badges */}
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                    <motion.span
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.18, ...springConfig }}
                      className="px-3 py-1.5 rounded-full bg-[#FFC800] border-2 border-b-3 border-[#1E293B] font-fredoka font-black text-xs text-[#1E293B]"
                    >
                      🛡️ 0 € de risque
                    </motion.span>

                    <motion.span
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.28, ...springConfig }}
                      className="px-3 py-1.5 rounded-full bg-[#E5F6FD] border-2 border-b-3 border-[#1E293B] font-fredoka font-black text-xs text-[#1899D6]"
                    >
                      ✨ La bourse, enfin lisible.
                    </motion.span>
                  </div>
                </div>

                {/* Pip dialogue box */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, ...springConfig }}
                  className="w-full bg-white rounded-3xl border-2 border-b-4 border-[#1E293B] p-5 text-left"
                >
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#46A302] font-fredoka">
                      Pip • Prêt au Décollage
                    </span>
                  </div>
                  <p className="text-sm sm:text-base font-extrabold text-[#1E293B] leading-relaxed">
                    « Tu as toutes les clés en main. Explore <strong>$TIKO</strong> ou cherche tes propres actions et ETFs dès maintenant ! »
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ==================== BOTTOM CTA BUTTON ==================== */}
        <div className="pt-2 pb-2">
          <button
            onClick={handleNext}
            className={`w-full py-3.5 px-6 rounded-2xl text-white font-fredoka font-black text-base border-2 border-b-4 border-[#1E293B] active:translate-y-1 active:border-b-2 transition-all cursor-pointer shadow-3d ${currentBtn.bg}`}
          >
            {currentBtn.label}
          </button>
        </div>
      </div>
    </div>
  );
}
