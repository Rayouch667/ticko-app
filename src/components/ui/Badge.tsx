'use client';

import React from 'react';

interface BadgeProps {
  variant?: 'action' | 'etf' | 'demo' | 'delta-pos' | 'delta-neg' | 'neutral' | 'accent-blue' | 'accent-yellow' | 'accent-purple';
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'neutral', children, className = '' }: BadgeProps) {
  const variantStyles = {
    action: 'bg-tiko-sky-soft text-tiko-sky-dark border-tiko-border',
    etf: 'bg-tiko-mint-soft text-tiko-mint-dark border-tiko-border',
    demo: 'bg-tiko-gold text-tiko-text border-tiko-border shadow-3d-sm',
    'delta-pos': 'bg-tiko-mint-soft text-tiko-mint-dark border-tiko-border',
    'delta-neg': 'bg-tiko-coral-soft text-tiko-coral-dark border-tiko-border',
    neutral: 'bg-slate-100 text-tiko-muted border-tiko-border',
    'accent-blue': 'bg-tiko-sky-soft text-tiko-sky-dark border-tiko-border',
    'accent-yellow': 'bg-tiko-gold-soft text-[#8F6400] border-tiko-border',
    'accent-purple': 'bg-tiko-purple-soft text-tiko-purple-dark border-tiko-border',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider border-2 ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

export function DeltaBadge({ delta, suffix = '%' }: { delta: number; suffix?: string }) {
  const isPositive = delta >= 0;
  const sign = isPositive ? '+' : '';
  const arrow = isPositive ? '▲' : '▼';

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-black border-2 border-b-3 border-tiko-border ${
        isPositive
          ? 'bg-tiko-mint-soft text-tiko-mint-dark'
          : 'bg-tiko-coral-soft text-tiko-coral-dark'
      }`}
    >
      <span>{arrow}</span>
      <span>
        {sign}
        {delta.toFixed(2)}
        {suffix}
      </span>
    </span>
  );
}
