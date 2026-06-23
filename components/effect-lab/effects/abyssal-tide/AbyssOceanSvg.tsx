/** SVGs do ecossistema Abyssal Tide — moldura de coral, correntes, bioluminescência e fauna distante. */

/** Ornamento de canto — recife de coral + onda enrolada e brotos bioluminescentes. */
export function AbyssFrameCornerSvg({ className }: { className?: string }) {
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
        stroke="var(--at-plankton, #7dd3fc)"
        strokeWidth="0.55"
        strokeLinecap="round"
        opacity="0.4"
      />
      <path
        d="M3 30V48"
        stroke="var(--at-plankton, #7dd3fc)"
        strokeWidth="0.55"
        strokeLinecap="round"
        opacity="0.4"
      />
      <path
        d="M13 13 Q9 22 5 30 Q3 40 3 48"
        stroke="var(--at-biolum-cyan, #22d3ee)"
        strokeWidth="0.4"
        strokeLinecap="round"
        opacity="0.34"
      />
      <path
        d="M13 13 Q22 9 30 5 Q40 3 48 3"
        stroke="var(--at-coral-accent, #5eead4)"
        strokeWidth="0.4"
        strokeLinecap="round"
        opacity="0.32"
      />
      <g stroke="var(--at-plankton, #67e8f9)" strokeWidth="0.9" strokeLinecap="round" fill="none" opacity="0.82">
        <path d="M13 14 C 13 11, 12 8, 10 5" />
        <path d="M13 14 C 11 11, 8 9, 6 9" />
        <path d="M13 14 C 14 10, 17 8, 20 7" />
        <path d="M13 14 C 16 12, 19 11, 22 11" />
        <path d="M13 14 C 12 12, 11 11, 9 11" />
      </g>
      <path
        d="M20 8 C 26 7, 31 9, 33 14 C 31 12, 27 11, 23 12"
        stroke="var(--at-coral-accent, #5eead4)"
        strokeWidth="0.5"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M8 20 C 7 26, 9 31, 14 33 C 12 31, 11 27, 12 23"
        stroke="var(--at-biolum-cyan, #22d3ee)"
        strokeWidth="0.5"
        strokeLinecap="round"
        opacity="0.46"
      />
      <g fill="var(--at-plankton, #a5f3fc)">
        <circle cx="10" cy="5.2" r="1.05" opacity="0.95" />
        <circle cx="6" cy="9" r="0.85" opacity="0.85" />
        <circle cx="20" cy="6.8" r="0.9" opacity="0.85" />
        <circle cx="22" cy="11" r="0.7" opacity="0.7" />
        <circle cx="9" cy="11" r="0.65" opacity="0.68" />
      </g>
      <g fill="var(--at-plankton, #67e8f9)" opacity="0.7">
        <circle cx="13" cy="14" r="1.5" />
      </g>
      <g fill="var(--at-plankton, #7dd3fc)" opacity="0.5">
        <circle cx="31" cy="4.4" r="0.7" />
        <circle cx="40" cy="3.6" r="0.55" />
        <circle cx="4.4" cy="31" r="0.7" />
        <circle cx="3.6" cy="40" r="0.55" />
      </g>
    </svg>
  );
}

/** Broto discreto ao longo das bordas — pequena onda com microbolhas. */
export function AbyssFrameAccentSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 8" className={className} aria-hidden fill="none">
      <path
        d="M1 5 C 7 3, 12 3, 16 4.4 C 20 5.8, 25 5.8, 30 4 C 34 2.6, 37 2.8, 39 3.4"
        stroke="var(--at-biolum-cyan, #22d3ee)"
        strokeWidth="0.5"
        strokeLinecap="round"
        opacity="0.32"
      />
      <circle className="abyss-bubble abyss-bubble--1" cx="11" cy="3.4" r="0.85" fill="var(--at-plankton, #a5f3fc)" opacity="0.46" />
      <circle className="abyss-bubble abyss-bubble--2" cx="22" cy="4.6" r="0.7" fill="var(--at-plankton, #67e8f9)" opacity="0.42" />
      <circle className="abyss-bubble abyss-bubble--3" cx="31" cy="3.2" r="0.6" fill="#5eead4" opacity="0.38" />
      <circle className="abyss-bubble abyss-bubble--4" cx="16" cy="2.4" r="0.4" fill="var(--at-plankton, #7dd3fc)" opacity="0.32" />
    </svg>
  );
}

/** Correntes oceânicas — fitas de fluxo horizontais (assinatura visual do card). */
export function OceanCurrentSvg({
  className,
  instanceId = "a"
}: {
  className?: string;
  instanceId?: string;
}) {
  const id = (name: string) => `atCurrent-${instanceId}-${name}`;

  return (
    <svg viewBox="0 0 420 300" className={className} aria-hidden fill="none" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id("teal")} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0" />
          <stop offset="30%" stopColor="#2dd4bf" stopOpacity="0.6" />
          <stop offset="70%" stopColor="#2dd4bf" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("cyan")} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
          <stop offset="34%" stopColor="#22d3ee" stopOpacity="0.58" />
          <stop offset="68%" stopColor="#22d3ee" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("aqua")} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#a5f3fc" stopOpacity="0" />
          <stop offset="45%" stopColor="#a5f3fc" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#a5f3fc" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={id("blend")} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
          <stop offset="50%" stopColor="#67e8f9" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
        </linearGradient>
        <filter id={id("soft")} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
      </defs>
      <g filter={`url(#${id("soft")})`}>
        <path
          d="M -20 70 C 80 40, 160 96, 260 66 C 340 42, 400 80, 440 60"
          stroke={`url(#${id("teal")})`}
          strokeWidth="16"
          strokeLinecap="round"
          opacity="0.5"
        />
        <path
          d="M -20 132 C 70 104, 150 158, 250 128 C 330 104, 400 142, 440 120"
          stroke={`url(#${id("cyan")})`}
          strokeWidth="13"
          strokeLinecap="round"
          opacity="0.46"
        />
        <path
          d="M -20 196 C 90 170, 170 222, 270 192 C 350 168, 400 204, 440 186"
          stroke={`url(#${id("blend")})`}
          strokeWidth="11"
          strokeLinecap="round"
          opacity="0.4"
        />
        <path
          d="M -20 240 C 80 220, 160 262, 260 236 C 340 216, 400 248, 440 234"
          stroke={`url(#${id("aqua")})`}
          strokeWidth="8"
          strokeLinecap="round"
          opacity="0.3"
        />
        <path
          d="M -20 38 C 90 18, 170 60, 270 34 C 350 14, 400 46, 440 30"
          stroke={`url(#${id("aqua")})`}
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.24"
        />
      </g>
    </svg>
  );
}

/** Partícula bioluminescente — núcleo brilhante com halo suave. */
export function BioluminescentParticleSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden>
      <circle cx="8" cy="8" r="6.5" fill="currentColor" opacity="0.16" />
      <circle cx="8" cy="8" r="3.6" fill="currentColor" opacity="0.4" />
      <circle cx="8" cy="8" r="1.7" fill="#ffffff" opacity="0.92" />
    </svg>
  );
}

export function SharkSilhouetteSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 44" className={className} aria-hidden fill="none">
      <g className="abyss-shark" fill="currentColor">
        <g className="abyss-shark__tail">
          <path d="M28 22 C 17 21, 8 16, 3 10 C 1 14, 1 19, 3 22 C 1 25, 1 30, 3 34 C 8 28, 17 23, 28 22 Z" />
        </g>
        <path
          className="abyss-shark__body"
          d="M28 22 C 44 13, 62 10, 82 13 C 98 16, 112 19, 124 22 C 112 25, 98 28, 82 31 C 62 34, 44 31, 28 22 Z"
        />
        <path d="M56 13 L 70 1 L 80 13 Z" />
        <path d="M74 27 C 80 32, 88 34, 94 31 C 88 29, 81 27, 74 27 Z" opacity="0.85" />
        <circle cx="114" cy="20.5" r="1.35" fill="#061820" />
      </g>
    </svg>
  );
}

/** Tartaruga marinha — silhueta lateral, nadando com calma para a direita. */
export function TurtleSilhouetteSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 104 56" className={className} aria-hidden fill="none">
      <g className="abyss-turtle" fill="currentColor">
        <g className="abyss-turtle__flipper abyss-turtle__flipper--rear">
          <path d="M24 32 C 16 36, 9 37, 4 34 C 9 32, 16 30, 24 32 Z" />
        </g>
        <ellipse className="abyss-turtle__shell" cx="46" cy="28" rx="26" ry="17" />
        <path
          className="abyss-turtle__shell-mark"
          d="M34 28 C 38 22, 46 20, 54 22 C 58 26, 54 32, 46 34 C 38 32, 34 28, 34 28 Z"
          opacity="0.38"
        />
        <g className="abyss-turtle__flipper abyss-turtle__flipper--front">
          <path d="M54 34 C 62 40, 70 42, 78 38 C 70 35, 62 33, 54 34 Z" />
        </g>
        <path
          className="abyss-turtle__head"
          d="M68 24 C 78 22, 88 23, 96 27 C 92 30, 82 31, 72 29 C 70 28, 68 26, 68 24 Z"
        />
        <path className="abyss-turtle__neck" d="M62 26 C 66 25, 70 25, 74 26" stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
        <circle cx="90" cy="26" r="0.75" fill="#061820" opacity="0.45" />
      </g>
    </svg>
  );
}

/** Cardume de peixes pequenos — grupo estilizado nadando para a direita. */
export function FishSchoolSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 88 32" className={className} aria-hidden fill="currentColor">
      <g className="abyss-fish-school">
        <g className="abyss-fish abyss-fish--1" transform="translate(2 12)">
          <path d="M0 5 C 4 3, 9 3, 13 5 C 9 6.5, 4 6.5, 0 5 Z M 0 5 L -3 3 L -3 7 Z" />
        </g>
        <g className="abyss-fish abyss-fish--2" transform="translate(16 8)">
          <path d="M0 5 C 4 3, 9 3, 13 5 C 9 6.5, 4 6.5, 0 5 Z M 0 5 L -3 3 L -3 7 Z" />
        </g>
        <g className="abyss-fish abyss-fish--3" transform="translate(30 14)">
          <path d="M0 5 C 4 3, 9 3, 13 5 C 9 6.5, 4 6.5, 0 5 Z M 0 5 L -3 3 L -3 7 Z" />
        </g>
        <g className="abyss-fish abyss-fish--4" transform="translate(44 9)">
          <path d="M0 5 C 4 3, 9 3, 13 5 C 9 6.5, 4 6.5, 0 5 Z M 0 5 L -3 3 L -3 7 Z" />
        </g>
        <g className="abyss-fish abyss-fish--5" transform="translate(58 13)">
          <path d="M0 5 C 4 3, 9 3, 13 5 C 9 6.5, 4 6.5, 0 5 Z M 0 5 L -3 3 L -3 7 Z" />
        </g>
        <g className="abyss-fish abyss-fish--6" transform="translate(70 10)">
          <path d="M0 4.5 C 3.5 2.8, 8 2.8, 11.5 4.5 C 8 5.8, 3.5 5.8, 0 4.5 Z M 0 4.5 L -2.5 2.8 L -2.5 6.2 Z" opacity="0.85" />
        </g>
      </g>
    </svg>
  );
}
