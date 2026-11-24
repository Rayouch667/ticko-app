'use client';

import React from 'react';
import { TimeframeKey } from '@/types/finance';

interface TimeframeSelectorProps {
  activeTimeframe: TimeframeKey;
  onChange: (tf: TimeframeKey) => void;
}

const TIMEFRAMES: { key: TimeframeKey; label: string }[] = [
  { key: '1S', label: '1 Semaine' },
  { key: '1M', label: '1 Mois' },
  { key: '1A', label: '1 An' },
  { key: '5A', label: '5 Ans' },
];

export function TimeframeSelector({ activeTimeframe, onChange }: TimeframeSelectorProps) {
  return (
    <div className="grid grid-cols-4 gap-2 w-full pt-3">
      {TIMEFRAMES.map(({ key, label }) => {
        const isActive = activeTimeframe === key;
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            className={`
              py-2 px-1 text-center font-black text-xs sm:text-sm rounded-xl border-2 select-none transition-all duration-75 cursor-pointer
              active:translate-y-1 active:border-b-2
              ${
                isActive
                  ? 'bg-kubo-blue text-white border-kubo-blue-dark border-b-4 shadow-sm'
                  : 'bg-kubo-surface text-kubo-muted border-kubo-border border-b-4 border-b-kubo-shadow hover:bg-slate-50'
              }
            `}
            title={label}
          >
            {key}
          </button>
        );
      })}
    </div>
  );
}
