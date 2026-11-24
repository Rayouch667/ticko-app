'use client';

import React, { useState, useEffect } from 'react';
import { PipMascotSvg } from '@/components/mascot/PipMascot';
import { ChevronRight, ChevronLeft, Sparkles, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { playSound, triggerHaptic } from '@/lib/sound';
import { useWatchlist } from '@/context/WatchlistContext';

const ONBOARDING_STORAGE_KEY = 'ticko_onboarding_completed_v1';

interface OnboardingModalProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

export function OnboardingModal({ forceOpen = false, onClose }: OnboardingModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);
  const { soundEnabled } = useWatchlist();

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

  const handleFinish = () => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
      confetti({
        particleCount: 45,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#58CC02', '#1CB0F6', '#FFC800'],
      });
    } catch {
      // ignore
    }
    playSound('success', soundEnabled);
    triggerHaptic(20);
    setIsOpen(false);
    if (onClose) onClose();
  };

  const handleSkip = () => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
    playSound('pop', soundEnabled);
    setIsOpen(false);
    if (onClose) onClose();
  };

  const nextStep = () => {
    playSound('pop', soundEnabled);
    triggerHaptic(10);
    if (step < 3) {
      setStep(step + 1);
    } else {
      handleFinish();
    }
  };

  const prevStep = () => {
    playSound('pop', soundEnabled);
    if (step > 0) setStep(step - 1);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
      <div className="relative w-full max-w-[440px] bg-[#F7F7F5] rounded-3xl border-3 border-b-6 border-[#1E293B] p-5 sm:p-6 shadow-2xl overflow-hidden animate-[popIn_0.25s_ease-out]">
        {/* Top Progress Bars + Skip button */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex-1 grid grid-cols-4 gap-1.5">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`h-2.5 rounded-full border border-[#1E293B] transition-all duration-300 ${
                  idx <= step ? 'bg-[#58CC02]' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>

          <button
            onClick={handleSkip}
            className="w-8 h-8 rounded-xl bg-white border-2 border-[#1E293B] flex items-center justify-center text-slate-500 hover:text-[#1E293B] active:scale-95 transition-all cursor-pointer"
            title="Passer l'introduction"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Slide Content */}
        <div key={step} className="space-y-4 animate-[popIn_0.22s_ease-out]">
          {step === 0 && (
            <div className="text-center space-y-3">
              <div className="mx-auto w-28 h-28 rounded-3xl bg-[#E5F6FD] border-2 border-b-4 border-[#1E293B] flex items-center justify-center shadow-sm">
                <div className="animate-[pipBob_3s_ease-in-out_infinite]">
                  <PipMascotSvg mood="bullish" size={96} />
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FFC800] border-2 border-[#1E293B] text-xs font-black uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                Bienvenue sur Ticko
              </span>

              <h2 className="font-fredoka font-black text-2xl text-[#1E293B] leading-tight">
                La bourse expliquée simplement, sans jargon !
              </h2>

              <p className="text-xs sm:text-sm font-extrabold text-slate-600 leading-relaxed">
                Je suis <strong>Pip</strong>, ton pingouin trader en bretelles. Ici, on analyse de vraies actions et des ETFs de façon tactile, visuelle et <strong>100 % sans risque financier réel</strong>.
              </p>
            </div>
          )}

          {step === 1 && (
            <div className="text-center space-y-3">
              {/* Animated 2-Finger Range Chart Illustration */}
              <div className="bg-white rounded-2xl border-2 border-b-4 border-[#1E293B] p-4 space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEFBE6] border-2 border-[#1E293B] text-[#46A302] text-xs font-black animate-bounce">
                  <span>✌️ Jan →Sep</span>
                  <span>•</span>
                  <span className="font-mono">+28.40%</span>
                </div>

                <svg viewBox="0 0 280 90" className="w-full h-24 overflow-visible">
                  {/* Grayed outside curve */}
                  <path
                    d="M 10 70 C 40 68, 55 55, 75 58 C 110 62, 145 25, 205 22 C 235 20, 255 32, 270 28"
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  {/* Highlighted green middle range */}
                  <rect x="75" y="8" width="130" height="75" fill="#58CC02" fillOpacity="0.1" rx="6" />
                  <path
                    d="M 75 58 C 110 62, 145 25, 205 22"
                    fill="none"
                    stroke="#58CC02"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <line x1="75" y1="10" x2="75" y2="80" stroke="#58CC02" strokeWidth="2" strokeDasharray="3 3" />
                  <line x1="205" y1="10" x2="205" y2="80" stroke="#58CC02" strokeWidth="2" strokeDasharray="3 3" />
                  <circle cx="75" cy="58" r="6" fill="#FFFFFF" stroke="#58CC02" strokeWidth="3.5" />
                  <circle cx="205" cy="22" r="6" fill="#FFFFFF" stroke="#58CC02" strokeWidth="3.5" />
                </svg>
              </div>

              <span className="inline-block px-3 py-1 rounded-full bg-[#EEFBE6] text-[#46A302] border-2 border-[#1E293B] text-xs font-black uppercase">
                ✌️ Astuce Graphique
              </span>

              <h2 className="font-fredoka font-black text-xl sm:text-2xl text-[#1E293B] leading-tight">
                Compare 2 dates avec 2 doigts (ou clic-glissé) !
              </h2>

              <p className="text-xs sm:text-sm font-extrabold text-slate-600 leading-relaxed">
                Glisse <strong>1 doigt</strong> pour lire le prix jour par jour. Pose <strong>2 doigts</strong> (ou maintiens le clic souris en glissant sur ordi) pour mesurer la croissance exacte en <strong>Vert Menthe</strong> ou <strong>Rouge Corail</strong> !
              </p>
            </div>
          )}

          {step === 2 && (
            <div className="text-center space-y-3">
              {/* Animated Stat Card + 3 Tiers Preview */}
              <div className="bg-white rounded-2xl border-2 border-b-4 border-[#1E293B] p-3.5 text-left space-y-2.5">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#E5F6FD] border-2 border-[#1CB0F6]">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🏷️</span>
                    <div>
                      <span className="text-[11px] font-black text-slate-500 block">P/E Ratio</span>
                      <span className="font-fredoka font-black text-base text-[#1E293B]">22.4x</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-black px-2 py-1 rounded-lg bg-[#1CB0F6] text-white">
                    📈 Courbe 5 ans en haut
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div className="p-2 rounded-xl bg-blue-50 border border-blue-200 text-[10px] font-black text-[#1899D6]">
                    💡 1. En clair
                  </div>
                  <div className="p-2 rounded-xl bg-slate-100 border border-slate-300 text-[10px] font-black text-slate-700">
                    📊 2. Contexte
                  </div>
                  <div className="p-2 rounded-xl bg-[#FFF9E6] border border-[#FFC800] text-[10px] font-black text-[#8F6400]">
                    ⚠️ 3. Nuance
                  </div>
                </div>
              </div>

              <span className="inline-block px-3 py-1 rounded-full bg-[#E5F6FD] text-[#1899D6] border-2 border-[#1E293B] text-xs font-black uppercase">
                📊 Pédagogie en 3 Étages
              </span>

              <h2 className="font-fredoka font-black text-xl sm:text-2xl text-[#1E293B] leading-tight">
                Clique sur un Chiffre Clé pour tracer son historique !
              </h2>

              <p className="text-xs sm:text-sm font-extrabold text-slate-600 leading-relaxed">
                Dans l'onglet <strong>Chiffres Clés</strong>, toucher une carte trace immédiatement son <strong>évolution sur 5 ans</strong> sur le graphique du haut et déroule son explication en 3 étages juste en dessous.
              </p>
            </div>
          )}

          {step === 3 && (
            <div className="text-center space-y-3">
              <div className="bg-white rounded-2xl border-2 border-b-4 border-[#1E293B] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-slate-500">Capital Virtuel Offert</span>
                  <span className="text-xs font-black px-2 py-0.5 rounded-full bg-[#FFC800] border border-[#1E293B]">
                    🐧 $TIKO Inclus
                  </span>
                </div>
                <div className="font-fredoka font-black text-3xl text-[#58CC02] font-mono">
                  10 000,00 $
                </div>
                <p className="text-[11px] font-bold text-slate-500">
                  Entraîne-toi sur l'action démo <strong>$TIKO</strong> ou sur de vraies actions en temps réel et débloque les badges de Pip !
                </p>
              </div>

              <span className="inline-block px-3 py-1 rounded-full bg-[#FFF9E6] text-[#8F6400] border-2 border-[#1E293B] text-xs font-black uppercase">
                💼 Simulateur & Quêtes
              </span>

              <h2 className="font-fredoka font-black text-xl sm:text-2xl text-[#1E293B] leading-tight">
                Prêt à faire tes premiers pas ?
              </h2>

              <p className="text-xs sm:text-sm font-extrabold text-slate-600 leading-relaxed">
                Tu disposes de <strong>10 000 $ fictifs</strong> pour tester tes idées, répondre aux mini-scénarios d'Earnings et maintenir ta série quotidienne 🔥 !
              </p>
            </div>
          )}
        </div>

        {/* Bottom Navigation Buttons */}
        <div className="flex items-center justify-between gap-2.5 mt-6">
          {step > 0 ? (
            <button
              onClick={prevStep}
              className="px-4 py-3 rounded-2xl bg-white text-[#1E293B] font-black text-xs sm:text-sm border-2 border-b-4 border-[#1E293B] active:translate-y-1 active:border-b-2 transition-all flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
              <span>Retour</span>
            </button>
          ) : (
            <button
              onClick={handleSkip}
              className="px-4 py-3 rounded-2xl text-slate-500 font-black text-xs hover:text-[#1E293B] cursor-pointer"
            >
              Passer
            </button>
          )}

          <button
            onClick={nextStep}
            className="flex-1 py-3 px-5 rounded-2xl bg-[#58CC02] hover:bg-[#52be02] text-white font-black text-xs sm:text-sm border-2 border-b-4 border-[#1E293B] active:translate-y-1 active:border-b-2 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>{step === 3 ? "C'est parti ! 🚀" : 'Suivant'}</span>
            {step < 3 && <ChevronRight className="w-4 h-4 stroke-[2.5]" />}
          </button>
        </div>
      </div>
    </div>
  );
}
