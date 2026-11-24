'use client';

import React from 'react';

interface Button3DProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'surface' | 'green' | 'blue' | 'yellow' | 'coral' | 'purple' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  active?: boolean;
  children: React.ReactNode;
}

export function Button3D({
  variant = 'surface',
  size = 'md',
  fullWidth = false,
  active = false,
  className = '',
  children,
  ...props
}: Button3DProps) {
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs font-black rounded-xl',
    md: 'px-4 py-2.5 text-sm font-black rounded-2xl',
    lg: 'px-6 py-3.5 text-base font-black rounded-2xl',
  };

  const variantClasses = {
    surface: active
      ? 'bg-kubo-blue-soft text-kubo-blue-dark border-kubo-blue border-b-kubo-blue-dark'
      : 'bg-kubo-surface text-kubo-text border-kubo-border border-b-kubo-shadow hover:bg-slate-50',
    green:
      'bg-kubo-green text-white border-kubo-green-dark border-b-[#368002] hover:bg-[#52be02]',
    blue:
      'bg-kubo-blue text-white border-kubo-blue-dark border-b-[#127cb0] hover:bg-[#19a5e8]',
    yellow:
      'bg-kubo-yellow text-kubo-text border-kubo-yellow-dark border-b-[#bf8800] hover:bg-[#f5c000]',
    coral:
      'bg-kubo-coral text-white border-kubo-coral-dark border-b-[#bf2020] hover:bg-[#f24141]',
    purple:
      'bg-kubo-purple text-white border-kubo-purple-dark border-b-[#854ba8] hover:bg-[#c270f5]',
    ghost:
      'bg-transparent text-kubo-muted border-transparent border-b-transparent hover:bg-slate-200/50',
  };

  return (
    <button
      className={`
        inline-flex items-center justify-center gap-2 select-none font-nunito tracking-wide transition-all duration-75
        border-2 border-b-4 active:translate-y-1 active:border-b-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer
        ${sizeClasses[size]}
        ${variantClasses[variant]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}
