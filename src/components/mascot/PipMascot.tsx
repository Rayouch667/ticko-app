'use client';

import React from 'react';

export type PipMood = 'neutral' | 'curious' | 'bullish' | 'happy' | 'alert' | 'excited';

interface PipMascotProps {
  mood?: PipMood;
  message?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showCard?: boolean;
}

export function PipMascotSvg({ mood = 'neutral', size = 64 }: { mood?: PipMood; size?: number }) {
  // Normalize mood aliases
  const normalizedMood: 'neutral' | 'curious' | 'bullish' =
    mood === 'curious' || mood === 'alert'
      ? 'curious'
      : mood === 'bullish' || mood === 'excited' || mood === 'happy'
      ? 'bullish'
      : 'neutral';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="transition-transform duration-300 hover:scale-105 active:scale-95"
      aria-hidden="true"
    >
      {/* Ombre portée au sol */}
      <ellipse cx="120" cy="218" rx="68" ry="11" fill="#1E293B" fillOpacity="0.14" />

      {/* Pattes orange */}
      <path
        d="M72 198 C62 198 54 206 58 214 C62 220 96 220 100 212 C103 205 92 198 72 198 Z"
        fill="#FF9600"
        stroke="#1E293B"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M168 198 C178 198 186 206 182 214 C178 220 144 220 140 212 C137 205 148 198 168 198 Z"
        fill="#FF9600"
        stroke="#1E293B"
        strokeWidth="6"
        strokeLinejoin="round"
      />

      {/* Ailes / Nageoires */}
      <path
        d="M52 115 C24 128 18 158 34 168 C46 175 62 156 64 138"
        fill="#2B3A4A"
        stroke="#1E293B"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M188 115 C216 128 222 158 206 168 C194 175 178 156 176 138"
        fill="#2B3A4A"
        stroke="#1E293B"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Corps principal ardoise foncée */}
      <path
        d="M120 34 C72 34 48 76 48 134 C48 182 76 206 120 206 C164 206 192 182 192 134 C192 76 168 34 120 34 Z"
        fill="#2B3A4A"
        stroke="#1E293B"
        strokeWidth="6"
      />

      {/* Reflet sur la tête */}
      <path d="M88 48 C102 42 126 42 142 48" stroke="#475569" strokeWidth="5" strokeLinecap="round" />

      {/* Ventre & Visage blanc */}
      <path
        d="M120 62 C92 62 82 82 88 100 C74 114 68 138 72 162 C76 186 96 196 120 196 C144 196 164 186 168 162 C172 138 166 114 152 100 C158 82 148 62 120 62 Z"
        fill="#FFFFFF"
        stroke="#1E293B"
        strokeWidth="5"
        strokeLinejoin="round"
      />

      {/* ==================== BRETELLES BLEU ÉLECTRIQUE (#1CB0F6) ==================== */}
      {/* Bretelle gauche */}
      <path
        d="M94 126 L94 190"
        stroke="#1CB0F6"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M94 126 L94 190"
        stroke="#1E293B"
        strokeWidth="2.5"
        fill="none"
      />
      {/* Boucle dorée gauche */}
      <rect x="88" y="166" width="12" height="10" rx="3" fill="#FFC800" stroke="#1E293B" strokeWidth="2.5" />

      {/* Bretelle droite */}
      <path
        d="M146 126 L146 190"
        stroke="#1CB0F6"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M146 126 L146 190"
        stroke="#1E293B"
        strokeWidth="2.5"
        fill="none"
      />
      {/* Boucle dorée droite */}
      <rect x="140" y="166" width="12" height="10" rx="3" fill="#FFC800" stroke="#1E293B" strokeWidth="2.5" />

      {/* ==================== NŒUD PAPILLON ROUGE / CORAIL (#FF4B4B) ==================== */}
      <g>
        {/* Aile gauche du nœud */}
        <polygon points="120,123 103,114 103,132" fill="#FF4B4B" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
        {/* Aile droite du nœud */}
        <polygon points="120,123 137,114 137,132" fill="#FF4B4B" stroke="#1E293B" strokeWidth="3.5" strokeLinejoin="round" />
        {/* Nœud central */}
        <rect x="114" y="117" width="12" height="12" rx="3" fill="#D93636" stroke="#1E293B" strokeWidth="3" />
      </g>

      {/* Joues roses */}
      <ellipse cx="82" cy="102" rx="9" ry="5.5" fill="#FF85A1" fillOpacity="0.78" />
      <ellipse cx="158" cy="102" rx="9" ry="5.5" fill="#FF85A1" fillOpacity="0.78" />

      {/* ==================== YEUX ET EXPRESSION DYNAMIQUE ==================== */}
      {normalizedMood === 'neutral' && (
        <g id="eyes-neutral">
          <circle cx="95" cy="86" r="11.5" fill="#1E293B" />
          <circle cx="91.5" cy="82.5" r="4" fill="#FFFFFF" />
          <circle cx="98.5" cy="89.5" r="1.8" fill="#FFFFFF" />

          <circle cx="145" cy="86" r="11.5" fill="#1E293B" />
          <circle cx="141.5" cy="82.5" r="4" fill="#FFFFFF" />
          <circle cx="148.5" cy="89.5" r="1.8" fill="#FFFFFF" />
        </g>
      )}

      {normalizedMood === 'curious' && (
        <g id="eyes-curious">
          {/* Oeil gauche grand ouvert vers le haut-droite */}
          <circle cx="96" cy="85" r="12" fill="#1E293B" />
          <circle cx="99" cy="82" r="4.5" fill="#FFFFFF" />
          {/* Sourcil gauche relevé interrogateur */}
          <path d="M84 72 Q96 66 106 72" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" fill="none" />

          {/* Oeil droit plissé curieux */}
          <circle cx="144" cy="87" r="10.5" fill="#1E293B" />
          <circle cx="147" cy="84" r="3.5" fill="#FFFFFF" />
          <path d="M136 74 Q146 76 154 73" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" fill="none" />

          {/* Petite bulle interrogation dorée */}
          <g transform="translate(162, 54)">
            <circle cx="12" cy="12" r="11" fill="#FFC800" stroke="#1E293B" strokeWidth="3" />
            <text x="12" y="17" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1E293B" fontFamily="sans-serif">?</text>
          </g>
        </g>
      )}

      {normalizedMood === 'bullish' && (
        <g id="eyes-bullish">
          {/* Yeux ultra souriants en arcs joyeux façon Duolingo */}
          <path d="M83 88 C83 75 107 75 107 88" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M133 88 C133 75 157 75 157 88" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" fill="none" />

          {/* Étoile de réussite verte haussière */}
          <g transform="translate(158, 48)">
            <circle cx="14" cy="14" r="13" fill="#58CC02" stroke="#1E293B" strokeWidth="3" />
            <path d="M9 14 L12 18 L19 10" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        </g>
      )}

      {/* Bec tactile */}
      <path
        d="M105 98 C105 92 135 92 135 98 C135 108 126 116 120 116 C114 116 105 108 105 98 Z"
        fill="#FFB703"
        stroke="#1E293B"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <path d="M108 101 Q120 106 132 101" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />

      {/* Mèche / Plume sur la tête */}
      <path
        d="M116 34 C112 20 124 14 128 24 C132 16 142 22 134 35"
        fill="#2B3A4A"
        stroke="#1E293B"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* ==================== PIÈCE D'OR ($) FLOTTANTE À DROITE ==================== */}
      <g className="animate-[coinFloat_3s_ease-in-out_infinite]" transform="translate(182, 110)">
        <ellipse cx="18" cy="18" rx="16" ry="16" fill="#FFC800" stroke="#1E293B" strokeWidth="4" />
        <ellipse cx="18" cy="18" rx="12" ry="12" fill="#FFE066" stroke="#1E293B" strokeWidth="2" strokeDasharray="3 3" />
        <text
          x="18"
          y="24"
          textAnchor="middle"
          fontSize="18"
          fontWeight="900"
          fill="#1E293B"
          fontFamily="monospace"
        >
          $
        </text>
      </g>
    </svg>
  );
}

export function PipMascot({
  mood = 'neutral',
  message,
  size = 'md',
  className = '',
  showCard = true,
}: PipMascotProps) {
  const pixelSize = size === 'sm' ? 56 : size === 'lg' ? 84 : 70;

  const moodBoxClass =
    mood === 'curious' || mood === 'alert'
      ? 'bg-tiko-gold-soft border-tiko-gold'
      : mood === 'bullish' || mood === 'excited' || mood === 'happy'
      ? 'bg-tiko-mint-soft border-tiko-mint'
      : 'bg-tiko-sky-soft border-tiko-sky';

  if (!showCard) {
    return (
      <div className={`flex items-center justify-center p-2 rounded-2xl border-2 border-b-4 border-tiko-border bg-white shadow-3d-sm ${className}`}>
        <PipMascotSvg mood={mood} size={pixelSize} />
      </div>
    );
  }

  return (
    <section
      className={`bg-white rounded-2xl border-2 border-tiko-border border-b-4 border-b-tiko-shadow p-3.5 flex items-center gap-3.5 transition-all duration-200 shadow-sm ${className}`}
      aria-live="polite"
    >
      <div
        className={`w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 flex items-center justify-center rounded-2xl border-2 border-b-4 border-tiko-border ${moodBoxClass} transition-colors duration-300 overflow-visible`}
      >
        <div className="animate-[pipBob_3.4s_ease-in-out_infinite]">
          <PipMascotSvg mood={mood} size={pixelSize} />
        </div>
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-[11px] font-black uppercase tracking-wider text-tiko-sky-dark font-fredoka">
            Pip • Le Pingouin Trader
          </span>
          <span className="inline-block w-2 h-2 rounded-full bg-tiko-mint animate-pulse" />
        </div>
        <p className="text-xs sm:text-sm font-extrabold text-tiko-text leading-snug">
          {message || 'Pas besoin de costume 3 pièces pour comprendre un bilan ! Prêt à explorer ?'}
        </p>
      </div>
    </section>
  );
}
