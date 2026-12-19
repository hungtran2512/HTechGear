import React, { useId } from 'react';

export interface BrandLogoProps {
  /**
   * "dark" = for dark backgrounds (renders bright white + cyan/indigo wordmark)
   * "light" = for light backgrounds (renders deep slate + cyan/indigo wordmark)
   */
  variant?: 'dark' | 'light';
  /** When true, renders only the geometric hexagon/circuit H-mark icon. */
  compact?: boolean;
  /** Optional size preset */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 32, text: 'text-lg', sub: 'text-[8px]' },
  md: { icon: 40, text: 'text-xl', sub: 'text-[9px]' },
  lg: { icon: 48, text: 'text-2xl', sub: 'text-[10px]' },
} as const;

export function BrandLogo({
  variant = 'dark',
  compact = false,
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const hexGradId = `htg-hex-${uid}`;
  const hGradId = `htg-h-${uid}`;
  const dims = SIZE_MAP[size];

  const isDarkSurface = variant === 'dark';
  const hexFill = isDarkSurface ? '#0B1120' : '#0F172A';
  const primaryTextClass = isDarkSurface ? 'text-slate-50' : 'text-slate-900';
  const subtitleClass = isDarkSurface ? 'text-slate-400' : 'text-slate-500';

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      aria-label="HTechGear"
    >
      <svg
        width={dims.icon}
        height={dims.icon}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={hexGradId}
            x1="6"
            y1="6"
            x2="58"
            y2="58"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
          <linearGradient
            id={hGradId}
            x1="18"
            y1="16"
            x2="46"
            y2="48"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="55%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#818CF8" />
          </linearGradient>
        </defs>

        <polygon
          points="32,4 56,18 56,46 32,60 8,46 8,18"
          fill={hexFill}
          stroke={`url(#${hexGradId})`}
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <polygon
          points="32,10 51,21 51,43 32,54 13,43 13,21"
          fill="none"
          stroke="#06B6D4"
          strokeOpacity="0.25"
          strokeWidth="1"
        />
        <path
          d="M15 24H19M45 40H49M32 10V15M32 49V54"
          stroke="#06B6D4"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
        <circle cx="15" cy="24" r="1.8" fill="#22D3EE" />
        <circle cx="49" cy="40" r="1.8" fill="#818CF8" />
        <path
          d="M21 19H26.5V29.2H37.5V19H43V45H37.5V34.5H26.5V45H21V19Z"
          fill={`url(#${hGradId})`}
        />
        <rect x="29.5" y="30" width="5" height="3.7" rx="1" fill={hexFill} />
        <circle cx="32" cy="31.85" r="1.4" fill="#22D3EE" />
      </svg>

      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={`${dims.text} font-extrabold tracking-tight ${primaryTextClass}`}
          >
            HTech
            <span className="bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
              Gear
            </span>
          </span>
          <span
            className={`${dims.sub} mt-0.5 font-semibold tracking-[0.2em] uppercase ${subtitleClass}`}
          >
            Pro Tech Store
          </span>
        </span>
      )}
    </span>
  );
}

export default BrandLogo;
