/** SVGs florais — integrados ao card Spirit Blossom. */

export function SakuraBloomSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <g fill="currentColor">
        <ellipse cx="12" cy="5.2" rx="3.1" ry="4.4" opacity="0.92" />
        <ellipse cx="17.8" cy="9.2" rx="3.1" ry="4.4" transform="rotate(72 12 12)" opacity="0.88" />
        <ellipse cx="15.6" cy="16.2" rx="3.1" ry="4.4" transform="rotate(144 12 12)" opacity="0.9" />
        <ellipse cx="8.4" cy="16.2" rx="3.1" ry="4.4" transform="rotate(216 12 12)" opacity="0.86" />
        <ellipse cx="6.2" cy="9.2" rx="3.1" ry="4.4" transform="rotate(288 12 12)" opacity="0.9" />
        <circle cx="12" cy="12" r="2.1" opacity="0.95" />
      </g>
    </svg>
  );
}

export function SakuraPetalMarkSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 18" className={className} aria-hidden>
      <path d="M7 1.2c0 0 4.6 4.2 4.2 8.6-.3 3.2-2.2 5.8-4.2 7.2-2-1.4-3.9-4-4.2-7.2C2.4 5.4 7 1.2 7 1.2Z" />
    </svg>
  );
}

export function SpiritBranchSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 32" className={className} aria-hidden>
      <path
        d="M4 26C12 22 18 14 28 10C34 7.5 40 6 44 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx="28" cy="10" r="2.2" fill="currentColor" opacity="0.7" />
      <circle cx="18" cy="15" r="1.6" fill="currentColor" opacity="0.55" />
      <circle cx="36" cy="7" r="1.4" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

/** Ornamento de canto — moldura interna floral Spirit Blossom. */
export function FloralFrameCornerSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 52 52" className={className} aria-hidden fill="none">
      <path
        d="M3 30V10Q3 3 10 3H30"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        opacity="0.62"
      />
      <path
        d="M30 3H48"
        stroke="var(--sb-petal-pink, #fbcfe8)"
        strokeWidth="0.55"
        strokeLinecap="round"
        opacity="0.42"
      />
      <path
        d="M3 30V48"
        stroke="var(--sb-petal-pink, #fbcfe8)"
        strokeWidth="0.55"
        strokeLinecap="round"
        opacity="0.42"
      />
      <path
        d="M13 13 Q20 7 28 4.5 Q38 3 48 3"
        stroke="var(--sb-petal-deep, #f472b6)"
        strokeWidth="0.38"
        strokeLinecap="round"
        opacity="0.34"
      />
      <path
        d="M13 13 Q7 20 4.5 28 Q3 38 3 48"
        stroke="var(--sb-corner-accent, #c084fc)"
        strokeWidth="0.38"
        strokeLinecap="round"
        opacity="0.32"
      />
      <path
        d="M8 22C11 18 14 12 20 8"
        stroke="var(--sb-corner-accent, #c084fc)"
        strokeWidth="0.5"
        strokeLinecap="round"
        opacity="0.4"
      />
      <path
        d="M20 6C24 8 28 12 32 16"
        stroke="var(--sb-petal-deep, #f472b6)"
        strokeWidth="0.42"
        strokeLinecap="round"
        opacity="0.34"
      />
      <path
        d="M6 20C8 24 10 28 14 32"
        stroke="var(--sb-corner-accent, #d8b4fe)"
        strokeWidth="0.4"
        strokeLinecap="round"
        opacity="0.32"
      />
      <g fill="#ec4899">
        <ellipse cx="13" cy="13" rx="2.8" ry="4.1" opacity="0.88" />
        <ellipse cx="17.4" cy="10.8" rx="2.4" ry="3.5" transform="rotate(72 13 13)" opacity="0.78" />
        <ellipse cx="16.2" cy="16.4" rx="2.4" ry="3.5" transform="rotate(144 13 13)" opacity="0.74" />
        <ellipse cx="9.8" cy="16.4" rx="2.4" ry="3.5" transform="rotate(216 13 13)" opacity="0.76" />
        <ellipse cx="8.6" cy="10.8" rx="2.4" ry="3.5" transform="rotate(288 13 13)" opacity="0.8" />
        <circle cx="13" cy="13" r="1.45" fill="#ffb7d5" opacity="0.95" />
      </g>
      <g fill="#f472b6" opacity="0.68">
        <ellipse cx="24" cy="9" rx="1.5" ry="2.2" transform="rotate(-20 24 9)" />
        <ellipse cx="26.2" cy="10.8" rx="1.2" ry="1.8" transform="rotate(40 26.2 10.8)" />
        <ellipse cx="23" cy="11.8" rx="1.1" ry="1.6" transform="rotate(100 23 11.8)" />
        <circle cx="24.8" cy="10.2" r="0.65" fill="#fbcfe8" opacity="0.9" />
      </g>
      <g fill="#fbcfe8" opacity="0.55">
        <ellipse cx="32" cy="3.8" rx="0.9" ry="1.3" transform="rotate(-12 32 3.8)" />
        <ellipse cx="40" cy="3.5" rx="0.75" ry="1.1" transform="rotate(8 40 3.5)" />
        <ellipse cx="3.8" cy="32" rx="0.9" ry="1.3" transform="rotate(78 3.8 32)" />
        <ellipse cx="3.5" cy="40" rx="0.75" ry="1.1" transform="rotate(98 3.5 40)" />
      </g>
      <path
        d="M22 5.5c0 0 1.8 2.2 1.4 4.4-.3 1.6-1.4 2.8-2.6 3.4"
        fill="#f472b6"
        opacity="0.52"
      />
      <path
        d="M5.5 22c0 0 2 1.6 2.6 3.6.5 1.6.2 3.2-.4 4.4"
        fill="#fbcfe8"
        opacity="0.44"
      />
      <path
        d="M34 8c0 0-.8 1.4-2 2-.8.4-1.6.2-2.2-.2"
        fill="#ffb7d5"
        opacity="0.38"
      />
      <circle cx="24" cy="7" r="0.75" fill="#7dd3fc" opacity="0.32" />
      <circle cx="7" cy="24" r="0.65" fill="#7dd3fc" opacity="0.26" />
    </svg>
  );
}

/** Faixas de energia espiritual — curvas etéreas, sem figuras. */
export function SpiritEnergyWispsSvg({
  className,
  instanceId = "a"
}: {
  className?: string;
  instanceId?: string;
}) {
  const id = (name: string) => `sbSpiritWisp-${instanceId}-${name}`;

  return (
    <svg viewBox="0 0 360 300" className={className} aria-hidden fill="none">
      <defs>
        <linearGradient id={id("rose")} x1="0%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#ffb7d5" stopOpacity="0" />
          <stop offset="28%" stopColor="#ffb7d5" stopOpacity="0.72" />
          <stop offset="72%" stopColor="#ffb7d5" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#ffb7d5" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("lilac")} x1="10%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#c084fc" stopOpacity="0" />
          <stop offset="32%" stopColor="#c084fc" stopOpacity="0.68" />
          <stop offset="68%" stopColor="#c084fc" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("sky")} x1="0%" y1="15%" x2="100%" y2="95%">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0" />
          <stop offset="40%" stopColor="#7dd3fc" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("blend")} x1="0%" y1="20%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#ffb7d5" stopOpacity="0" />
          <stop offset="45%" stopColor="#c084fc" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0" />
        </linearGradient>
        <filter id={id("soft")} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
      </defs>
      <g filter={`url(#${id("soft")})`}>
        <path
          d="M 8 18 C 52 42, 88 78, 118 128 C 148 178, 182 228, 248 288"
          stroke={`url(#${id("rose")})`}
          strokeWidth="16"
          strokeLinecap="round"
          opacity="0.42"
        />
        <path
          d="M 42 8 C 78 38, 102 82, 128 132 C 154 182, 192 232, 268 292"
          stroke={`url(#${id("lilac")})`}
          strokeWidth="13"
          strokeLinecap="round"
          opacity="0.36"
        />
        <path
          d="M 0 72 C 38 98, 72 138, 98 182 C 124 226, 158 262, 210 298"
          stroke={`url(#${id("sky")})`}
          strokeWidth="11"
          strokeLinecap="round"
          opacity="0.3"
        />
        <path
          d="M 28 52 C 68 88, 92 132, 112 172 C 132 212, 168 252, 232 278"
          stroke={`url(#${id("blend")})`}
          strokeWidth="9"
          strokeLinecap="round"
          opacity="0.28"
        />
        <path
          d="M 64 28 C 98 58, 118 96, 142 142 C 166 188, 204 234, 286 268"
          stroke={`url(#${id("rose")})`}
          strokeWidth="7"
          strokeLinecap="round"
          opacity="0.22"
        />
      </g>
    </svg>
  );
}

/** Broto discreto ao longo das linhas da moldura. */
export function FloralFrameLineAccentSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 8" className={className} aria-hidden fill="none">
      <path
        d="M1 4C8 3.5 14 2.5 22 3.2C28 3.8 34 4.5 39 4"
        stroke="var(--sb-petal-deep, #f472b6)"
        strokeWidth="0.45"
        strokeLinecap="round"
        opacity="0.28"
      />
      <ellipse cx="10" cy="3.2" rx="0.9" ry="1.3" fill="#fbcfe8" opacity="0.42" />
      <ellipse cx="22" cy="3.4" rx="0.75" ry="1.1" fill="#f472b6" opacity="0.38" />
      <ellipse cx="32" cy="4" rx="0.7" ry="1" fill="#d8b4fe" opacity="0.35" />
      <circle cx="16" cy="2.6" r="0.45" fill="#7dd3fc" opacity="0.28" />
    </svg>
  );
}
