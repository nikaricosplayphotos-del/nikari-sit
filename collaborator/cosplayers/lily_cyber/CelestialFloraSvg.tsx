/** SVGs florais — jardim celestial Cyrene (lírios). */

type SideSpraySvgProps = { className?: string; fullOpacity?: boolean };

function sideSprayOpacity(fullOpacity: boolean | undefined, value: number) {
  return fullOpacity ? 1 : value;
}

export function LilyPetalMarkSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 32" className={className} aria-hidden>
      <path d="M9 1.5c0 0 6.8 6.2 6.2 14.2-.5 4.8-3.2 9.2-6.2 14.8-3-5.6-5.7-10-6.2-14.8C2.2 7.7 9 1.5 9 1.5Z" />
    </svg>
  );
}

/** Lírio aberto — vista frontal, leitura botânica reforçada. */
export function LilyOpenSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 80" className={className} aria-hidden fill="none" preserveAspectRatio="xMidYMax meet">
      <path
        d="M32 52v24"
        stroke="var(--ol-stem-primary, #4ade80)"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        d="M32 58c-8 2-12 8-14 14M32 62c8 1 12 6 14 12"
        stroke="var(--ol-stem-secondary, #22c55e)"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M32 8c0 0-2 14-2 22 0 6 1 12 2 18 1-6 2-12 2-18 0-8-2-22-2-22Z"
        fill="var(--ol-petal-light, #ffffff)"
        stroke="var(--ol-petal-stroke, #bae6fd)"
        strokeWidth="0.55"
      />
      <path
        d="M32 8c0 0 10 8 14 18 3 8 2 16 0 22-4-8-8-16-14-22-2-6-2-12 0-18Z"
        fill="var(--ol-petal-primary, #7dd3fc)"
        stroke="var(--ol-petal-stroke, #38bdf8)"
        strokeWidth="0.5"
      />
      <path
        d="M32 8c0 0-10 8-14 18-3 8-2 16 0 22 4-8 8-16 14-22 2-6 2-12 0-18Z"
        fill="var(--ol-petal-primary, #7dd3fc)"
        stroke="var(--ol-petal-stroke, #38bdf8)"
        strokeWidth="0.5"
      />
      <path
        d="M32 12c0 0 6 6 8 14 1 5 0 10-2 14-2-4-3-9-2-14 2-8 6-14-4-14Z"
        fill="var(--ol-petal-light, #f0f9ff)"
        stroke="var(--ol-petal-light, #f0f9ff)"
        strokeWidth="0.4"
        opacity="0.95"
      />
      <path
        d="M32 12c0 0-6 6-8 14-1 5 0 10 2 14 2-4 3-9 2-14-2-8-6-14 4-14Z"
        fill="var(--ol-petal-light, #f0f9ff)"
        stroke="var(--ol-petal-light, #f0f9ff)"
        strokeWidth="0.4"
        opacity="0.95"
      />
      <ellipse cx="32" cy="50" rx="3.4" ry="5.2" fill="var(--ol-center-gold, #fde68a)" opacity="0.95" />
      <ellipse cx="32" cy="49" rx="1.6" ry="2.4" fill="var(--ol-center-gold, #fbbf24)" opacity="0.75" />
    </svg>
  );
}

/** Botão de lírio fechado. */
export function LilyBudSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 52" className={className} aria-hidden fill="none" preserveAspectRatio="xMidYMax meet">
      <path d="M18 38v12" stroke="var(--ol-stem-secondary, #22c55e)" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
      <path
        d="M18 4c0 0-1.5 12-1.5 20 0 5 .5 10 1.5 16 .5-4 1-9 1.5-14 1-8 0-16-1.5-22Z"
        fill="var(--ol-petal-light, #f0f9ff)"
        stroke="var(--ol-petal-stroke, #c4b5fd)"
        strokeWidth="0.45"
      />
      <path
        d="M18 4c0 0 5 6 7 14 1.5 5 1 10-.5 14-2-5-4-10-7-14-1.5-4-1.5-9 0-14Z"
        fill="var(--ol-petal-primary, #7dd3fc)"
        stroke="var(--ol-petal-stroke, #38bdf8)"
        strokeWidth="0.4"
      />
      <path
        d="M18 4c0 0-5 6-7 14-1.5 5-1 10 .5 14 2-5 4-10 7-14 1.5-4 1.5-9 0-14Z"
        fill="var(--ol-petal-primary, #7dd3fc)"
        stroke="var(--ol-petal-stroke, #38bdf8)"
        strokeWidth="0.4"
      />
    </svg>
  );
}

/** Lírio semiaberto. */
export function LilySemiOpenSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 68" className={className} aria-hidden fill="none" preserveAspectRatio="xMidYMax meet">
      <path d="M24 6c0 0-1 16-1 24 0 7 0 14 1 20 0-6 0-13 0-20 0-8 1-24 1-24Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.92" />
      <path
        d="M24 6c0 0 8 10 10 20 1.5 6 1 12-1 18-3-7-6-14-10-20-1.5-5-1.5-11 1-18Z"
        fill="var(--ol-petal-primary, #7dd3fc)"
        opacity="0.9"
      />
      <path
        d="M24 6c0 0-8 10-10 20-1.5 6-1 12 1 18 3-7 6-14 10-20 1.5-5 1.5-11-1-18Z"
        fill="var(--ol-petal-primary, #7dd3fc)"
        opacity="0.9"
      />
      <ellipse cx="24" cy="44" rx="2.2" ry="3.5" fill="var(--ol-center-gold, #fcd34d)" opacity="0.85" />
      <path d="M24 44v18" stroke="var(--ol-stem-primary, #86efac)" strokeWidth="0.9" strokeLinecap="round" opacity="0.48" />
    </svg>
  );
}

/** Canteiro BACK — silhuetas de fundo, flores sempre apontando para cima. */
export function LilyGardenBedBackSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 200" className={className} aria-hidden fill="none" preserveAspectRatio="xMidYMax meet">
      <path d="M0 196H420" stroke="var(--ol-stem-primary, #86efac)" strokeWidth="0.8" opacity="0.18" />
      <g opacity="0.38" transform="translate(28 108) scale(0.92)">
        <path d="M24 6c0 0-1.2 16-1.2 26 0 7 0 14 1.2 22 0-7 0-14 0-22 0-10 1.2-26 1.2-26Z" fill="var(--ol-petal-primary, #7dd3fc)" />
        <path d="M24 6c0 0 9 10 11 20 1.6 6.5 1 13-1.2 19-3.2-7-6.5-14-11-20-1.6-5.5-1.6-11.5 1.2-19Z" fill="var(--ol-petal-stroke, #bae6fd)" />
        <path d="M24 6c0 0-9 10-11 20-1.6 6.5-1 13 1.2 19 3.2-7 6.5-14 11-20 1.6-5.5 1.6-11.5-1.2-19Z" fill="var(--ol-petal-stroke, #bae6fd)" />
      </g>
      <g opacity="0.32" transform="translate(148 118) scale(0.78)">
        <path d="M22 6c0 0-1 15-1 23 0 6.5 0 13 1 19 0-6 0-12 0-19 0-8 1-23 1-23Z" fill="var(--ol-petal-light, #ddd6fe)" />
        <path d="M22 6c0 0 7.5 9 9.5 18 1.4 5.5 0.8 11-1 16-2.8-6.5-5.5-13-9.5-18-1.4-4.5-1.4-10 1-16Z" fill="var(--ol-petal-primary, #7dd3fc)" />
        <path d="M22 6c0 0-7.5 9-9.5 18-1.4 5.5-0.8 11 1 16 2.8-6.5 5.5-13 9.5-18 1.4-4.5 1.4-10-1-16Z" fill="var(--ol-petal-primary, #7dd3fc)" />
      </g>
      <g opacity="0.34" transform="translate(268 102) scale(0.86)">
        <path d="M26 6c0 0-1 17-1 25 0 7 0 14 1 21 0-7 0-14 0-21 0-9 1-25 1-25Z" fill="var(--ol-petal-light, #f0f9ff)" />
        <path d="M26 6c0 0 9 9 11 19 1.5 6 0.8 12-1.2 18-3-7-6-14-11-19-1.5-5-1.5-11 1.2-18Z" fill="var(--ol-petal-primary, #7dd3fc)" />
        <path d="M26 6c0 0-9 9-11 19-1.5 6-0.8 12 1.2 18 3-7 6-14 11-19 1.5-5 1.5-11-1.2-18Z" fill="var(--ol-petal-primary, #7dd3fc)" />
      </g>
      <g opacity="0.28" transform="translate(352 124) scale(0.72)">
        <path d="M18 4c0 0-1.5 13-1.5 21 0 5.5 0.5 11 1.5 17 .5-4.5 1-9 1.5-13.5 1-8.5 0-17-1.5-24.5Z" fill="var(--ol-petal-light, #ddd6fe)" />
        <path d="M18 4c0 0 5.5 6.5 7.5 15 1.6 5.5 1 11-.5 15.5-2.2-5.5-4.5-11-7.5-15-1.6-4.5-1.6-10 0.5-15.5Z" fill="var(--ol-petal-stroke, #bae6fd)" />
        <path d="M18 4c0 0-5.5 6.5-7.5 15-1.6 5.5-1 11 .5 15.5 2.2-5.5 4.5-11 7.5-15 1.6-4.5 1.6-10-0.5-15.5Z" fill="var(--ol-petal-stroke, #bae6fd)" />
      </g>
      <path d="M28 196C32 168 36 142 42 118M148 196C152 172 158 148 164 124M268 196C272 166 278 138 284 112" stroke="var(--ol-stem-primary, #86efac)" strokeWidth="1.1" strokeLinecap="round" opacity="0.2" />
    </svg>
  );
}

/** Canteiro MID — transição orgânica assimétrica. */
export function LilyGardenBedMidSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 200" className={className} aria-hidden fill="none" preserveAspectRatio="xMidYMax meet">
      <path d="M18 196C24 158 32 128 44 98M198 196C204 162 212 132 222 104M318 196C324 164 332 132 342 108" stroke="var(--ol-stem-primary, #4ade80)" strokeWidth="1.2" strokeLinecap="round" opacity="0.36" />
      <g transform="translate(52 92) scale(1.02)">
        <path d="M24 6c0 0-1.2 16-1.2 26 0 7 0 14 1.2 22 0-7 0-14 0-22 0-10 1.2-26 1.2-26Z" fill="var(--ol-petal-light, #f0f9ff)" opacity="0.92" />
        <path d="M24 6c0 0 9 10 11 20 1.6 6.5 1 13-1.2 19-3.2-7-6.5-14-11-20-1.6-5.5-1.6-11.5 1.2-19Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.86" />
        <path d="M24 6c0 0-9 10-11 20-1.6 6.5-1 13 1.2 19 3.2-7 6.5-14 11-20 1.6-5.5 1.6-11.5-1.2-19Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.86" />
        <ellipse cx="24" cy="48" rx="2.2" ry="3.4" fill="var(--ol-center-gold, #fde68a)" opacity="0.78" />
        <path d="M24 52v48" stroke="var(--ol-stem-primary, #86efac)" strokeWidth="1.1" strokeLinecap="round" opacity="0.42" />
      </g>
      <g transform="translate(168 104) scale(0.88)">
        <path d="M22 6c0 0-1 15-1 23 0 6.5 0 13 1 19 0-6 0-12 0-19 0-8 1-23 1-23Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.9" />
        <path d="M22 6c0 0 7.5 9 9.5 18 1.4 5.5 0.8 11-1 16-2.8-6.5-5.5-13-9.5-18-1.4-4.5-1.4-10 1-16Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.84" />
        <path d="M22 6c0 0-7.5 9-9.5 18-1.4 5.5-0.8 11 1 16 2.8-6.5 5.5-13 9.5-18 1.4-4.5 1.4-10-1-16Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.84" />
        <path d="M22 46v42" stroke="var(--ol-stem-primary, #86efac)" strokeWidth="0.95" strokeLinecap="round" opacity="0.38" />
      </g>
      <g transform="translate(248 78) scale(0.94)">
        <path d="M18 4c0 0-1.5 13-1.5 21 0 5.5 0.5 11 1.5 17 .5-4.5 1-9 1.5-13.5 1-8.5 0-17-1.5-24.5Z" fill="var(--ol-petal-light, #ddd6fe)" opacity="0.88" />
        <path d="M18 4c0 0 5.5 6.5 7.5 15 1.6 5.5 1 11-.5 15.5-2.2-5.5-4.5-11-7.5-15-1.6-4.5-1.6-10 0.5-15.5Z" fill="var(--ol-petal-stroke, #bae6fd)" opacity="0.8" />
        <path d="M18 4c0 0-5.5 6.5-7.5 15-1.6 5.5-1 11 .5 15.5 2.2-5.5 4.5-11 7.5-15 1.6-4.5 1.6-10-0.5-15.5Z" fill="var(--ol-petal-stroke, #bae6fd)" opacity="0.8" />
        <path d="M18 38v58" stroke="var(--ol-stem-primary, #86efac)" strokeWidth="0.9" strokeLinecap="round" opacity="0.36" />
      </g>
      <g transform="translate(338 98) scale(0.82)">
        <path d="M22 6c0 0-1 14-1 21 0 6 0 12 1 18 0-6 0-12 0-18 0-8 1-21 1-21Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.88" />
        <path d="M22 6c0 0 7 8 9 16 1.3 5 0.7 10-1 14-2.6-6-5-12-9-16-1.3-4.5-1.3-9.5 1-14Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.8" />
        <path d="M22 6c0 0-7 8-9 16-1.3 5-0.7 10 1 14 2.6-6 5-12 9-16 1.3-4.5 1.3-9.5-1-14Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.8" />
        <path d="M22 42v52" stroke="var(--ol-stem-primary, #86efac)" strokeWidth="0.9" strokeLinecap="round" opacity="0.34" />
      </g>
    </svg>
  );
}

/** Canteiro FRONT — identidade principal, campo invadindo o centro. */
export function LilyGardenBedFrontSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 200" className={className} aria-hidden fill="none" preserveAspectRatio="xMidYMax meet">
      <path d="M12 196C18 152 28 118 48 86M178 196C186 158 196 124 208 92M292 196C300 162 310 128 322 98" stroke="var(--ol-stem-secondary, #22c55e)" strokeWidth="1.5" strokeLinecap="round" opacity="0.52" />
      <path d="M48 86C62 82 74 72 84 58M208 92C222 88 236 76 248 62" stroke="var(--ol-stem-primary, #4ade80)" strokeWidth="1" strokeLinecap="round" opacity="0.44" />
      <g transform="translate(36 72) scale(1.28)">
        <path d="M24 6c0 0-1.2 16-1.2 26 0 7 0 14 1.2 22 0-7 0-14 0-22 0-10 1.2-26 1.2-26Z" fill="var(--ol-petal-light, #f0f9ff)" opacity="1" />
        <path d="M24 6c0 0 9 10 11 20 1.6 6.5 1 13-1.2 19-3.2-7-6.5-14-11-20-1.6-5.5-1.6-11.5 1.2-19Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.98" />
        <path d="M24 6c0 0-9 10-11 20-1.6 6.5-1 13 1.2 19 3.2-7 6.5-14 11-20 1.6-5.5 1.6-11.5-1.2-19Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.98" />
        <path d="M24 10c0 0 5.5 6 7 13 1 4.5 0 9.5-1.5 13-1.5-3.5-2.5-8-1.5-13 1.5-7 7-13-4-13Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.95" />
        <path d="M24 10c0 0-5.5 6-7 13-1 4.5 0 9.5 1.5 13 1.5-3.5 2.5-8 1.5-13-1.5-7-7-13 4-13Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.95" />
        <ellipse cx="24" cy="48" rx="2.6" ry="4" fill="var(--ol-center-gold, #fcd34d)" opacity="0.94" />
        <path d="M24 52v68" stroke="var(--ol-stem-secondary, #22c55e)" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
      </g>
      <g transform="translate(158 58) scale(1.18)">
        <path d="M26 6c0 0-1 17-1 25 0 7 0 14 1 21 0-7 0-14 0-21 0-9 1-25 1-25Z" fill="var(--ol-petal-light, #f0f9ff)" opacity="0.98" />
        <path d="M26 6c0 0 9 9 11 19 1.5 6 0.8 12-1.2 18-3-7-6-14-11-19-1.5-5-1.5-11 1.2-18Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.96" />
        <path d="M26 6c0 0-9 9-11 19-1.5 6-0.8 12 1.2 18 3-7 6-14 11-19 1.5-5 1.5-11-1.2-18Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.96" />
        <ellipse cx="26" cy="45" rx="2.5" ry="3.8" fill="var(--ol-center-gold, #fcd34d)" opacity="0.92" />
        <path d="M26 48v82" stroke="var(--ol-stem-secondary, #22c55e)" strokeWidth="1.3" strokeLinecap="round" opacity="0.52" />
      </g>
      <g transform="translate(278 68) scale(1.08)">
        <path d="M24 6c0 0-1 16-1 24 0 7 0 14 1 20 0-6 0-13 0-20 0-8 1-24 1-24Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.96" />
        <path d="M24 6c0 0 8 10 10 20 1.5 6 1 12-1 18-3-7-6-14-10-20-1.5-5-1.5-11 1-18Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.94" />
        <path d="M24 6c0 0-8 10-10 20-1.5 6-1 12 1 18 3-7 6-14 10-20 1.5-5 1.5-11-1-18Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.94" />
        <ellipse cx="24" cy="44" rx="2.2" ry="3.4" fill="var(--ol-center-gold, #fde68a)" opacity="0.88" />
        <path d="M24 46v72" stroke="var(--ol-stem-secondary, #22c55e)" strokeWidth="1.2" strokeLinecap="round" opacity="0.48" />
      </g>
      <g transform="translate(348 88) scale(0.92)">
        <path d="M18 4c0 0-1.5 13-1.5 21 0 5.5 0.5 11 1.5 17 .5-4.5 1-9 1.5-13.5 1-8.5 0-17-1.5-24.5Z" fill="var(--ol-petal-light, #ddd6fe)" opacity="0.94" />
        <path d="M18 4c0 0 5.5 6.5 7.5 15 1.6 5.5 1 11-.5 15.5-2.2-5.5-4.5-11-7.5-15-1.6-4.5-1.6-10 0.5-15.5Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.88" />
        <path d="M18 4c0 0-5.5 6.5-7.5 15-1.6 5.5-1 11 .5 15.5 2.2-5.5 4.5-11 7.5-15 1.6-4.5 1.6-10-0.5-15.5Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.88" />
        <path d="M18 38v58" stroke="var(--ol-stem-primary, #4ade80)" strokeWidth="1" strokeLinecap="round" opacity="0.42" />
      </g>
      <g transform="translate(118 108) scale(0.86)">
        <path d="M22 6c0 0-1 15-1 23 0 6.5 0 13 1 19 0-6 0-12 0-19 0-8 1-23 1-23Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.92" />
        <path d="M22 6c0 0 7.5 9 9.5 18 1.4 5.5 0.8 11-1 16-2.8-6.5-5.5-13-9.5-18-1.4-4.5-1.4-10 1-16Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.88" />
        <path d="M22 6c0 0-7.5 9-9.5 18-1.4 5.5-0.8 11 1 16 2.8-6.5 5.5-13 9.5-18 1.4-4.5 1.4-10-1-16Z" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.88" />
        <path d="M22 46v50" stroke="var(--ol-stem-primary, #86efac)" strokeWidth="0.95" strokeLinecap="round" opacity="0.4" />
      </g>
    </svg>
  );
}

/**
 * Floreta de lírio — desenhada com a BASE na origem (0,0), crescendo para cima.
 * Assim cada flor é ancorada exatamente na ponta de um galho.
 */
function LilyFloret({
  x,
  y,
  scale = 1,
  rot = 0,
  o,
  variant = "open",
  pale = false
}: {
  x: number;
  y: number;
  scale?: number;
  rot?: number;
  o: (value: number) => number;
  variant?: "open" | "bud";
  pale?: boolean;
}) {
  const white = pale ? "var(--ol-petal-light, #dbeafe)" : "var(--ol-petal-light, #f0f9ff)";
  const blue = pale ? "var(--ol-petal-stroke, #bae6fd)" : "var(--ol-petal-primary, #7dd3fc)";
  const transform = `translate(${x} ${y}) rotate(${rot}) scale(${scale})`;

  if (variant === "bud") {
    return (
      <g transform={transform}>
        <path d="M0 0C-0.6 -5 0.6 -11 0 -16" stroke="var(--ol-stem-secondary, #22c55e)" strokeWidth="1.3" strokeLinecap="round" opacity={o(0.6)} />
        <path d="M0 -15C-4 -20 -5 -27 -2 -33 0 -29 1 -22 0 -15Z" fill={blue} opacity={o(0.9)} />
        <path d="M0 -15C4 -20 5 -27 2 -33 0 -29 -1 -22 0 -15Z" fill={blue} opacity={o(0.9)} />
        <path d="M0 -15C-1.4 -23 -1 -30 0 -35 1 -30 1.4 -23 0 -15Z" fill={white} opacity={o(0.95)} />
      </g>
    );
  }

  return (
    <g transform={transform}>
      <path d="M0 0C-1 -8 1 -16 0 -24" stroke="var(--ol-stem-secondary, #22c55e)" strokeWidth="1.5" strokeLinecap="round" opacity={o(0.62)} />
      <path d="M0 -22C-10 -31 -14 -44 -9 -55 -3 -48 -1 -34 0 -22Z" fill={blue} opacity={o(0.95)} />
      <path d="M0 -22C10 -31 14 -44 9 -55 3 -48 1 -34 0 -22Z" fill={blue} opacity={o(0.95)} />
      <path d="M0 -22C-3 -35 -3 -48 0 -57 3 -48 3 -35 0 -22Z" fill={white} opacity={o(0.98)} />
      <path d="M0 -24C-1.6 -33 -1 -43 0 -49 1 -43 1.6 -33 0 -24Z" fill={white} opacity={o(0.85)} />
      <ellipse cx="0" cy="-27" rx="1.9" ry="3.1" fill="var(--ol-center-gold, #fcd34d)" opacity={o(0.92)} />
    </g>
  );
}

/** Silhuetas profundas — plano BACK (ambiente). */
export function LilySideSprayBackSvg({ className, fullOpacity }: SideSpraySvgProps) {
  const o = (value: number) => sideSprayOpacity(fullOpacity, value);

  return (
    <svg viewBox="0 0 130 320" className={className} aria-hidden fill="none" preserveAspectRatio="xMidYMax meet">
      {/* caule principal */}
      <path
        d="M52 318C48 256 46 196 48 140 49 96 48 60 50 26"
        stroke="var(--ol-stem-primary, #86efac)"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity={o(0.26)}
      />
      {/* galhos */}
      <path d="M48 214C40 208 33 200 29 190" stroke="var(--ol-stem-primary, #86efac)" strokeWidth="1.1" strokeLinecap="round" opacity={o(0.22)} />
      <path d="M49 150C58 145 65 138 70 128" stroke="var(--ol-stem-primary, #86efac)" strokeWidth="1" strokeLinecap="round" opacity={o(0.2)} />
      {/* flores ancoradas nas pontas */}
      <LilyFloret x={50} y={246} scale={1.05} rot={-6} o={o} pale />
      <LilyFloret x={29} y={190} scale={0.82} rot={-24} o={o} pale />
      <LilyFloret x={70} y={128} scale={0.78} rot={20} o={o} variant="bud" pale />
      <LilyFloret x={50} y={26} scale={0.7} rot={2} o={o} variant="bud" pale />
    </svg>
  );
}

/** Lírios médios — plano MID (transição). */
export function LilySideSprayMidSvg({ className, fullOpacity }: SideSpraySvgProps) {
  const o = (value: number) => sideSprayOpacity(fullOpacity, value);

  return (
    <svg viewBox="0 0 130 320" className={className} aria-hidden fill="none" preserveAspectRatio="xMidYMax meet">
      {/* caule principal */}
      <path
        d="M50 318C45 256 42 198 44 144 45 104 44 70 47 34"
        stroke="var(--ol-stem-primary, #4ade80)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity={o(0.42)}
      />
      {/* galhos */}
      <path d="M44 206C53 201 60 195 66 186" stroke="var(--ol-stem-primary, #4ade80)" strokeWidth="1.3" strokeLinecap="round" opacity={o(0.38)} />
      <path d="M45 150C36 145 30 138 27 128" stroke="var(--ol-stem-primary, #4ade80)" strokeWidth="1.2" strokeLinecap="round" opacity={o(0.36)} />
      {/* flores ancoradas nas pontas */}
      <LilyFloret x={47} y={238} scale={1.08} rot={-6} o={o} />
      <LilyFloret x={66} y={186} scale={0.94} rot={16} o={o} />
      <LilyFloret x={27} y={128} scale={0.82} rot={-22} o={o} variant="bud" />
      <LilyFloret x={47} y={34} scale={0.74} rot={3} o={o} variant="bud" />
    </svg>
  );
}

/** Lírios hero — plano FRONT (identidade principal). */
export function LilySideSprayFrontSvg({ className, fullOpacity }: SideSpraySvgProps) {
  const o = (value: number) => sideSprayOpacity(fullOpacity, value);

  return (
    <svg viewBox="0 0 130 320" className={className} aria-hidden fill="none" preserveAspectRatio="xMidYMax meet">
      {/* caule principal */}
      <path
        d="M48 318C42 252 39 190 41 132 42 96 41 64 44 30"
        stroke="var(--ol-stem-secondary, #22c55e)"
        strokeWidth="2.3"
        strokeLinecap="round"
        opacity={o(0.62)}
      />
      {/* galhos */}
      <path d="M41 196C51 190 60 184 67 174" stroke="var(--ol-stem-primary, #4ade80)" strokeWidth="1.6" strokeLinecap="round" opacity={o(0.52)} />
      <path d="M41 138C52 134 61 127 69 118" stroke="var(--ol-stem-primary, #4ade80)" strokeWidth="1.5" strokeLinecap="round" opacity={o(0.5)} />
      <path d="M43 96C35 90 29 82 26 72" stroke="var(--ol-stem-primary, #4ade80)" strokeWidth="1.4" strokeLinecap="round" opacity={o(0.48)} />
      {/* flores ancoradas nas pontas */}
      <LilyFloret x={45} y={252} scale={1.32} rot={-6} o={o} />
      <LilyFloret x={67} y={174} scale={1.06} rot={16} o={o} />
      <LilyFloret x={69} y={118} scale={0.98} rot={20} o={o} />
      <LilyFloret x={26} y={72} scale={0.9} rot={-24} o={o} />
      <LilyFloret x={44} y={30} scale={0.78} rot={4} o={o} variant="bud" />
    </svg>
  );
}

/** Ramo lateral completo — compat legado. */
export function LilySideSpraySvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 130 320" className={className} aria-hidden fill="none" preserveAspectRatio="xMidYMax meet">
      <path
        d="M62 316C60 252 57 198 54 148 51 102 48 62 44 24"
        stroke="var(--ol-stem-primary, #4ade80)"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.52"
      />
      <path
        d="M54 148C38 142 28 128 22 112M52 108C68 102 78 88 84 72M48 68C34 74 26 86 22 102"
        stroke="var(--ol-stem-primary, #86efac)"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.48"
      />
      <path
        d="M44 24C52 38 58 52 62 68M56 198C42 204 32 218 26 236M58 252C72 246 82 232 88 216"
        stroke="var(--ol-stem-primary, #86efac)"
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.42"
      />
      {/* Lírio aberto grande — base */}
      <g transform="translate(14 188) scale(1.08)">
        <path d="M24 6c0 0-1.2 16-1.2 26 0 7 0 14 1.2 22 0-7 0-14 0-22 0-10 1.2-26 1.2-26Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.98" />
        <path
          d="M24 6c0 0 9 10 11 20 1.6 6.5 1 13-1.2 19-3.2-7-6.5-14-11-20-1.6-5.5-1.6-11.5 1.2-19Z"
          fill="var(--ol-petal-primary, #7dd3fc)"
          opacity="0.92"
        />
        <path
          d="M24 6c0 0-9 10-11 20-1.6 6.5-1 13 1.2 19 3.2-7 6.5-14 11-20 1.6-5.5 1.6-11.5-1.2-19Z"
          fill="var(--ol-petal-primary, #7dd3fc)"
          opacity="0.92"
        />
        <path
          d="M24 10c0 0 5.5 6 7 13 1 4.5 0 9.5-1.5 13-1.5-3.5-2.5-8-1.5-13 1.5-7 7-13-4-13Z"
          fill="var(--ol-petal-stroke, #bae6fd)"
          opacity="0.88"
        />
        <path
          d="M24 10c0 0-5.5 6-7 13-1 4.5 0 9.5 1.5 13 1.5-3.5 2.5-8 1.5-13-1.5-7-7-13 4-13Z"
          fill="var(--ol-petal-stroke, #bae6fd)"
          opacity="0.88"
        />
        <ellipse cx="24" cy="48" rx="2.4" ry="3.6" fill="var(--ol-center-gold, #fcd34d)" opacity="0.88" />
      </g>
      {/* Semiaberto — meio */}
      <g transform="translate(38 108) scale(0.92)">
        <path d="M22 6c0 0-1 15-1 23 0 6.5 0 13 1 19 0-6 0-12 0-19 0-8 1-23 1-23Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.96" />
        <path
          d="M22 6c0 0 7.5 9 9.5 18 1.4 5.5 0.8 11-1 16-2.8-6.5-5.5-13-9.5-18-1.4-4.5-1.4-10 1-16Z"
          fill="var(--ol-petal-primary, #7dd3fc)"
          opacity="0.9"
        />
        <path
          d="M22 6c0 0-7.5 9-9.5 18-1.4 5.5-0.8 11 1 16 2.8-6.5 5.5-13 9.5-18 1.4-4.5 1.4-10-1-16Z"
          fill="var(--ol-petal-primary, #7dd3fc)"
          opacity="0.9"
        />
        <ellipse cx="22" cy="42" rx="2" ry="3.2" fill="var(--ol-center-gold, #fde68a)" opacity="0.82" />
      </g>
      {/* Botão — alto */}
      <g transform="translate(6 32) scale(0.88)">
        <path d="M18 4c0 0-1.5 13-1.5 21 0 5.5 0.5 11 1.5 17 .5-4.5 1-9 1.5-13.5 1-8.5 0-17-1.5-24.5Z" fill="var(--ol-petal-light, #ddd6fe)" opacity="0.94" />
        <path
          d="M18 4c0 0 5.5 6.5 7.5 15 1.6 5.5 1 11-.5 15.5-2.2-5.5-4.5-11-7.5-15-1.6-4.5-1.6-10 0.5-15.5Z"
          fill="var(--ol-petal-stroke, #bae6fd)"
          opacity="0.88"
        />
        <path
          d="M18 4c0 0-5.5 6.5-7.5 15-1.6 5.5-1 11 .5 15.5 2.2-5.5 4.5-11 7.5-15 1.6-4.5 1.6-10-0.5-15.5Z"
          fill="var(--ol-petal-stroke, #bae6fd)"
          opacity="0.88"
        />
      </g>
      {/* Lírio aberto — topo */}
      <g transform="translate(22 8) scale(0.82)">
        <path d="M26 6c0 0-1 17-1 25 0 7 0 14 1 21 0-7 0-14 0-21 0-9 1-25 1-25Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.95" />
        <path
          d="M26 6c0 0 9 9 11 19 1.5 6 0.8 12-1.2 18-3-7-6-14-11-19-1.5-5-1.5-11 1.2-18Z"
          fill="var(--ol-petal-primary, #7dd3fc)"
          opacity="0.9"
        />
        <path
          d="M26 6c0 0-9 9-11 19-1.5 6-0.8 12 1.2 18 3-7 6-14 11-19 1.5-5 1.5-11-1.2-18Z"
          fill="var(--ol-petal-primary, #7dd3fc)"
          opacity="0.9"
        />
        <ellipse cx="26" cy="45" rx="2.2" ry="3.4" fill="var(--ol-center-gold, #fcd34d)" opacity="0.85" />
      </g>
      {/* Botão — meio-baixo */}
      <g transform="translate(48 248) scale(0.78)">
        <path d="M16 4c0 0-1.2 11-1.2 18 0 4.5 0.4 9 1.2 14 .4-3.5 0.8-7.5 1.2-11 0.8-7 0-14-1.2-21Z" fill="var(--ol-petal-light, #ddd6fe)" opacity="0.9" />
        <path
          d="M16 4c0 0 4.5 5.5 6 12 1.2 4.2 0.8 8.5-.4 12-1.8-4.5-3.5-9-6-12-1.2-3.5-1.2-7.5 0.4-12Z"
          fill="var(--ol-petal-stroke, #bae6fd)"
          opacity="0.85"
        />
        <path
          d="M16 4c0 0-4.5 5.5-6 12-1.2 4.2-0.8 8.5 0.4 12 1.8-4.5 3.5-9 6-12 1.2-3.5 1.2-7.5-0.4-12Z"
          fill="var(--ol-petal-stroke, #bae6fd)"
          opacity="0.85"
        />
      </g>
      {/* Aberto médio — meio-alto */}
      <g transform="translate(52 148) scale(0.72)">
        <path d="M22 6c0 0-1 14-1 21 0 6 0 12 1 18 0-6 0-12 0-18 0-8 1-21 1-21Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.92" />
        <path
          d="M22 6c0 0 7 8 9 16 1.3 5 0.7 10-1 14-2.6-6-5-12-9-16-1.3-4.5-1.3-9.5 1-14Z"
          fill="var(--ol-petal-primary, #7dd3fc)"
          opacity="0.86"
        />
        <path
          d="M22 6c0 0-7 8-9 16-1.3 5-0.7 10 1 14 2.6-6 5-12 9-16 1.3-4.5 1.3-9.5-1-14Z"
          fill="var(--ol-petal-primary, #7dd3fc)"
          opacity="0.86"
        />
        <ellipse cx="22" cy="40" rx="1.8" ry="2.8" fill="var(--ol-center-gold, #fde68a)" opacity="0.78" />
      </g>
      <ellipse cx="42" cy="278" rx="6" ry="10" fill="var(--ol-petal-light, #f8fafc)" opacity="0.55" transform="rotate(-22 42 278)" />
      <ellipse cx="30" cy="298" rx="5" ry="8" fill="var(--ol-petal-stroke, #bae6fd)" opacity="0.48" transform="rotate(16 30 298)" />
      <ellipse cx="68" cy="228" rx="4" ry="7" fill="var(--ol-petal-light, #ddd6fe)" opacity="0.42" transform="rotate(-12 68 228)" />
    </svg>
  );
}

/** Cantos inferiores — cluster denso de lírios. */
export function LilyCornerClusterSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 120" className={className} aria-hidden fill="none">
      <path
        d="M6 114C16 100 28 84 42 70 58 54 74 40 96 28"
        stroke="var(--ol-stem-primary, #4ade80)"
        strokeWidth="1.35"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M42 70c-7 9-9 20-7 30M58 54c5 7 7 16 5 24M74 40c-5 6-7 14-5 20M28 88c8-2 14-8 18-16"
        stroke="var(--ol-stem-primary, #86efac)"
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.44"
      />
      <g transform="translate(58 4) scale(1.05)">
        <path d="M32 8c0 0-2 15-2 23 0 6.5 1 13 2 19 1-6 2-12 2-19 0-8-2-23-2-23Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.98" />
        <path
          d="M32 8c0 0 10 9 14 19 3 8.5 2 17 0 23-4-8.5-8-17-14-23-2-6.5-2-13 0-19Z"
          fill="var(--ol-petal-primary, #7dd3fc)"
          opacity="0.92"
        />
        <path
          d="M32 8c0 0-10 9-14 19-3 8.5-2 17 0 23 4-8.5 8-17 14-23 2-6.5 2-13 0-19Z"
          fill="var(--ol-petal-primary, #7dd3fc)"
          opacity="0.92"
        />
        <ellipse cx="32" cy="52" rx="3.2" ry="4.8" fill="var(--ol-center-gold, #fcd34d)" opacity="0.88" />
      </g>
      <g transform="translate(4 38) scale(0.88)">
        <path d="M18 4c0 0-1.5 13-1.5 21 0 5.5 0.5 11 1.5 17 .5-4.5 1-9.5 1.5-14 1-8.5 0-17-1.5-24Z" fill="var(--ol-petal-light, #ddd6fe)" opacity="0.94" />
        <path
          d="M18 4c0 0 5.5 6.5 7.5 15 1.6 5.5 1 11-.5 15.5-2.2-5.5-4.5-11-7.5-15-1.6-4.5-1.6-10 0.5-15.5Z"
          fill="var(--ol-petal-stroke, #bae6fd)"
          opacity="0.88"
        />
        <path
          d="M18 4c0 0-5.5 6.5-7.5 15-1.6 5.5-1 11 .5 15.5 2.2-5.5 4.5-11 7.5-15 1.6-4.5 1.6-10-0.5-15.5Z"
          fill="var(--ol-petal-stroke, #bae6fd)"
          opacity="0.88"
        />
      </g>
      <g transform="translate(82 44) scale(0.78)">
        <path d="M24 6c0 0-1 16-1 24 0 7 0 14 1 20 0-6 0-13 0-20 0-8 1-24 1-24Z" fill="var(--ol-petal-light, #f8fafc)" opacity="0.94" />
        <path
          d="M24 6c0 0 8 10 10 20 1.5 6 1 12-1 18-3-7-6-14-10-20-1.5-5-1.5-11 1-18Z"
          fill="var(--ol-petal-primary, #7dd3fc)"
          opacity="0.88"
        />
        <path
          d="M24 6c0 0-8 10-10 20-1.5 6-1 12 1 18 3-7 6-14 10-20 1.5-5 1.5-11-1-18Z"
          fill="var(--ol-petal-primary, #7dd3fc)"
          opacity="0.88"
        />
        <ellipse cx="24" cy="44" rx="2.2" ry="3.4" fill="var(--ol-center-gold, #fde68a)" opacity="0.8" />
      </g>
      <g transform="translate(104 78) scale(0.62)">
        <path d="M16 4c0 0-1.2 11-1.2 18 0 4.5 0.4 9 1.2 14 .4-3.5 0.8-7.5 1.2-11 0.8-7 0-14-1.2-21Z" fill="var(--ol-petal-light, #ddd6fe)" opacity="0.88" />
        <path
          d="M16 4c0 0 4.5 5.5 6 12 1.2 4.2 0.8 8.5-.4 12-1.8-4.5-3.5-9-6-12-1.2-3.5-1.2-7.5 0.4-12Z"
          fill="var(--ol-petal-stroke, #bae6fd)"
          opacity="0.82"
        />
        <path
          d="M16 4c0 0-4.5 5.5-6 12-1.2 4.2-0.8 8.5 0.4 12 1.8-4.5 3.5-9 6-12 1.2-3.5 1.2-7.5-0.4-12Z"
          fill="var(--ol-petal-stroke, #bae6fd)"
          opacity="0.82"
        />
      </g>
      <ellipse cx="112" cy="96" rx="4.5" ry="6.5" fill="var(--ol-petal-light, #f8fafc)" opacity="0.52" />
      <ellipse cx="22" cy="106" rx="4" ry="5.5" fill="var(--ol-petal-stroke, #bae6fd)" opacity="0.45" />
    </svg>
  );
}

/** Cantoneira da moldura — só linhas douradas/azuis, sem lírio. */
export function LilyFrameCornerAccentSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 52 52" className={className} aria-hidden fill="none">
      <path
        d="M3 30V10Q3 3 10 3H30"
        stroke="var(--ol-center-gold, #fcd34d)"
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.88"
      />
      <path d="M30 3H48" stroke="var(--ol-petal-light, #f0f9ff)" strokeWidth="0.62" strokeLinecap="round" opacity="0.68" />
      <path d="M3 30V48" stroke="var(--ol-petal-light, #f0f9ff)" strokeWidth="0.62" strokeLinecap="round" opacity="0.68" />
    </svg>
  );
}

/** Ornamento de canto superior — moldura nobre com lírio apontando para cima. */
export function LilyFrameCornerSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 52 52" className={className} aria-hidden fill="none">
      <path
        d="M3 30V10Q3 3 10 3H30"
        stroke="var(--ol-center-gold, #fcd34d)"
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.88"
      />
      <path d="M30 3H48" stroke="var(--ol-petal-light, #f0f9ff)" strokeWidth="0.62" strokeLinecap="round" opacity="0.68" />
      <path d="M3 30V48" stroke="var(--ol-petal-light, #f0f9ff)" strokeWidth="0.62" strokeLinecap="round" opacity="0.68" />
      <path
        d="M12 12c0 0-1 10-1 16 0 4 0 8 1 12 0-4 0-8 0-12 0-6 1-16 1-16Z"
        fill="var(--ol-petal-light, #f8fafc)"
        opacity="0.96"
      />
      <path
        d="M12 12c0 0 5 5 6 12 1 4 0 8-1 11-2-5-4-10-6-12-1-3-1-7 1-11Z"
        fill="var(--ol-petal-primary, #7dd3fc)"
        opacity="0.88"
      />
      <path
        d="M12 12c0 0-5 5-6 12-1 4 0 8 1 11 2-5 4-10 6-12 1-3 1-7-1-11Z"
        fill="var(--ol-petal-primary, #7dd3fc)"
        opacity="0.88"
      />
      <circle cx="12" cy="28" r="1.2" fill="var(--ol-center-gold, #fde68a)" opacity="0.92" />
    </svg>
  );
}

/** Ornamento canto inferior — L invertido, lírio apontando para cima. */
export function LilyFrameCornerBottomSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 52 52" className={className} aria-hidden fill="none">
      <path
        d="M3 22V42Q3 49 10 49H30"
        stroke="var(--ol-center-gold, #fcd34d)"
        strokeWidth="0.95"
        strokeLinecap="round"
        opacity="0.88"
      />
      <path d="M30 49H48" stroke="var(--ol-petal-light, #f0f9ff)" strokeWidth="0.62" strokeLinecap="round" opacity="0.68" />
      <path d="M3 22V4" stroke="var(--ol-petal-light, #f0f9ff)" strokeWidth="0.62" strokeLinecap="round" opacity="0.68" />
      <path
        d="M12 32c0 0-1 10-1 16 0 4 0 8 1 12 0-4 0-8 0-12 0-6 1-16 1-16Z"
        fill="var(--ol-petal-light, #f8fafc)"
        opacity="0.96"
      />
      <path
        d="M12 32c0 0 5 5 6 12 1 4 0 8-1 11-2-5-4-10-6-12-1-3-1-7 1-11Z"
        fill="var(--ol-petal-primary, #7dd3fc)"
        opacity="0.88"
      />
      <path
        d="M12 32c0 0-5 5-6 12-1 4 0 8 1 11 2-5 4-10 6-12 1-3 1-7-1-11Z"
        fill="var(--ol-petal-primary, #7dd3fc)"
        opacity="0.88"
      />
      <circle cx="12" cy="48" r="1.2" fill="var(--ol-center-gold, #fde68a)" opacity="0.92" />
    </svg>
  );
}

/** Broto dourado ao longo das linhas da moldura. */
export function LilyFrameLineAccentSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 8" className={className} aria-hidden fill="none">
      <path
        d="M1 4C8 3.6 14 2.8 22 3.4C28 3.9 34 4.4 39 4.2"
        stroke="var(--ol-center-gold, #fcd34d)"
        strokeWidth="0.52"
        strokeLinecap="round"
        opacity="0.62"
      />
      <ellipse cx="10" cy="3.2" rx="0.9" ry="1.25" fill="var(--ol-petal-primary, #7dd3fc)" opacity="0.65" />
      <ellipse cx="22" cy="3.5" rx="0.75" ry="1.05" fill="var(--ol-petal-light, #f8fafc)" opacity="0.58" />
      <ellipse cx="32" cy="4" rx="0.7" ry="1" fill="var(--ol-petal-light, #ddd6fe)" opacity="0.55" />
    </svg>
  );
}

/** Pétala estática decorativa. */
export function StaticLilyPetalSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 18" className={className} aria-hidden>
      <path d="M6 1c0 0 4.2 3.8 3.8 8-.3 2.8-1.8 5.2-3.8 8-2-2.8-3.5-5.2-3.8-8C2.2 4.8 6 1 6 1Z" fill="currentColor" />
    </svg>
  );
}
