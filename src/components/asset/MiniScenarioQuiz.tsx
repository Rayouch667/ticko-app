'use client';

import React from 'react';
import { Quiz } from '@/types/finance';
import { useWatchlist } from '@/context/WatchlistContext';
import confetti from 'canvas-confetti';
import { RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';

interface MiniScenarioQuizProps {
  assetId: string;
  quiz: Quiz;
  onPipReact?: (mood: 'happy' | 'curious' | 'alert' | 'excited', msg: string) => void;
}

export function MiniScenarioQuiz({
  assetId,
  quiz,
  onPipReact,
}: MiniScenarioQuizProps) {
  const { quizAnswers, saveQuizAnswer, resetQuizAnswer } = useWatchlist();
  const currentAnswerLetter = quizAnswers[assetId.toUpperCase()];

  const selectedOption = quiz.options.find((opt) => opt.letter === currentAnswerLetter);

  const handleSelect = (letter: string) => {
    const opt = quiz.options.find((o) => o.letter === letter);
    saveQuizAnswer(assetId, letter, opt?.correct);
    if (!opt) return;

    if (opt.correct) {
      try {
        confetti({
          particleCount: 50,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#58CC02', '#FFC800', '#1CB0F6'],
        });
      } catch (err) {
        // ignore
      }
      if (onPipReact) {
        onPipReact('excited', 'Bravo ! Excellente analyse de la réaction du marché ! 🎉');
      }
    } else {
      if (onPipReact) {
        onPipReact('alert', 'Pas tout à fait ! Regarde l\'explication ci-dessous pour comprendre le piège.');
      }
    }
  };

  const handleReset = () => {
    resetQuizAnswer(assetId);
    if (onPipReact) {
      onPipReact('curious', 'À toi de jouer : analyse la situation et choisis l\'option !');
    }
  };

  return (
    <div className="bg-kubo-surface rounded-2xl border-2 border-kubo-border border-b-4 border-b-kubo-shadow p-4 sm:p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎯</span>
          <div>
            <h3 className="font-fredoka font-black text-sm sm:text-base text-kubo-text">
              Mini-Scénario Interactif
            </h3>
            <span className="text-[11px] font-extrabold text-kubo-blue">
              {quiz.quarter} • {quiz.date}
            </span>
          </div>
        </div>

        {selectedOption && (
          <button
            onClick={handleReset}
            className="flex items-center gap-1 text-xs font-black text-kubo-muted hover:text-kubo-text p-1.5 rounded-lg border border-kubo-border hover:bg-slate-50 transition-colors"
            title="Recommencer le scénario"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Rejouer</span>
          </button>
        )}
      </div>

      {/* Context box */}
      <div className="p-3 rounded-xl bg-slate-50 border-2 border-kubo-border mb-3 text-xs sm:text-sm font-bold text-kubo-text leading-relaxed">
        {quiz.context}
      </div>

      {/* Question */}
      <p className="font-black text-xs sm:text-sm text-kubo-text mb-3">
        ❓ {quiz.question}
      </p>

      {/* Options list */}
      <div className="space-y-2.5">
        {quiz.options.map((opt) => {
          const isSelected = currentAnswerLetter === opt.letter;
          let btnStyle = 'bg-kubo-surface border-kubo-border border-b-kubo-shadow text-kubo-text hover:bg-slate-50';

          if (isSelected) {
            if (opt.correct) {
              btnStyle = 'bg-kubo-green-soft border-kubo-green border-b-kubo-green-dark text-kubo-green-dark';
            } else {
              btnStyle = 'bg-kubo-coral-soft border-kubo-coral border-b-kubo-coral-dark text-kubo-coral-dark';
            }
          }

          return (
            <button
              key={opt.letter}
              onClick={() => handleSelect(opt.letter)}
              disabled={Boolean(selectedOption)}
              className={`w-full text-left p-3 rounded-2xl border-2 border-b-4 transition-all duration-75 select-none active:translate-y-1 active:border-b-2 flex items-start gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
            >
              <span
                className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs flex-shrink-0 border-2 ${
                  isSelected
                    ? opt.correct
                      ? 'bg-kubo-green text-white border-kubo-green-dark'
                      : 'bg-kubo-coral text-white border-kubo-coral-dark'
                    : 'bg-slate-100 text-kubo-text border-kubo-border'
                }`}
              >
                {opt.letter}
              </span>

              <div className="flex-1 min-w-0">
                <span className="text-xs sm:text-sm font-extrabold leading-snug block">
                  {opt.text}
                </span>

                {isSelected && (
                  <div className="mt-2 pt-2 border-t border-current/20 flex items-start gap-2">
                    {opt.correct ? (
                      <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-kubo-green stroke-[2.5]" />
                    ) : (
                      <AlertCircle className="w-4 h-4 flex-shrink-0 text-kubo-coral stroke-[2.5]" />
                    )}
                    <span className="text-xs font-bold leading-tight">
                      {opt.feedback}
                    </span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
