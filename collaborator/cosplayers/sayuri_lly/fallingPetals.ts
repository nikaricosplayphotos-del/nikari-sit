/** Pétalas em queda — Spirit Blossom (20–40, levas naturais). */

export const FALLING_PETAL_COUNT = 32;

/** 80% cantos superiores da moldura; 20% topo interno. */
const CORNER_ORIGIN_RATIO = 0.8;

export type PetalOrigin = "corner-tl" | "corner-tr" | "random-top";

export type FallingPetalSpec = {
  id: number;
  origin: PetalOrigin;
  left: string;
  startTop: string;
  rotStart: number;
  rotEnd: number;
  width: number;
  height: number;
  opacity: number;
  color: string;
  zIndex: 0 | 1 | 2;
  blur: number;
  duration: number;
  delay: number;
  drift: -1 | 1;
};

/** Paleta alinhada às flores ornamentais da moldura (SpiritFloraSvg). */
const FRAME_PETAL_COLORS = ["#ffb7d5", "#ec4899", "#f472b6", "#fbcfe8"] as const;
const RANDOM_TOP_COLORS = ["#ec4899", "#f472b6", "#fbcfe8", "#f9a8d4", "#ffb7d5"] as const;
const OPACITIES = [0.45, 0.6, 0.75] as const;

const SIZE_TIERS: ReadonlyArray<{ width: number; height: number }> = [
  { width: 8, height: 10 },
  { width: 9, height: 12 },
  { width: 10, height: 13 },
  { width: 11, height: 14 },
  { width: 12, height: 15 },
  { width: 13, height: 16 },
  { width: 14, height: 18 },
  { width: 15, height: 19 },
  { width: 16, height: 20 }
];

/** Levas 3→4→2→5 repetidas ao longo do ciclo (pausas curtas). */
const GUST_SIZES = [3, 4, 2, 5] as const;
const INTRA_STAGGER_S = 0.36;
const BURST_PAUSE_S = 1.05;
const PETAL_CYCLE_S = 40;

function buildGustSchedule(count: number): number[] {
  const schedule: number[] = [];
  let cursor = 0;

  while (schedule.length < count) {
    for (const burstSize of GUST_SIZES) {
      for (let i = 0; i < burstSize && schedule.length < count; i++) {
        schedule.push((cursor + i * INTRA_STAGGER_S) % PETAL_CYCLE_S);
      }
      cursor += burstSize * INTRA_STAGGER_S + BURST_PAUSE_S;
    }
  }

  return schedule.slice(0, count);
}

function originForIndex(index: number): PetalOrigin {
  if (index % 10 >= Math.round(10 * CORNER_ORIGIN_RATIO)) {
    return "random-top";
  }

  return index % 2 === 0 ? "corner-tl" : "corner-tr";
}

function cornerJitter(index: number): { x: number; y: number } {
  const spread = (index * 11 + 3) % 5;
  return {
    x: -3 + spread * 2,
    y: spread % 3
  };
}

function leftForOrigin(origin: PetalOrigin, index: number): string {
  const { x } = cornerJitter(index);

  switch (origin) {
    case "corner-tl":
      return `calc(var(--sb-bloom-center-x) + ${x}px)`;
    case "corner-tr":
      return `calc(100% - var(--sb-bloom-center-x) + ${x - 2}px)`;
    case "random-top":
      return `${12 + ((index * 17 + 9) % 76)}%`;
  }
}

function startTopForOrigin(origin: PetalOrigin, index: number): string {
  const { y } = cornerJitter(index);

  if (origin === "random-top") {
    return `${1 + (index % 4)}%`;
  }

  return `calc(var(--sb-bloom-center-y) + ${y}px)`;
}

function rotStartForOrigin(origin: PetalOrigin, index: number): number {
  const wobble = (index * 5) % 9;

  switch (origin) {
    case "corner-tl":
      return -22 + wobble;
    case "corner-tr":
      return 22 - wobble;
    case "random-top":
      return -14 + wobble;
  }
}

function colorForOrigin(origin: PetalOrigin, index: number): string {
  if (origin === "random-top") {
    return RANDOM_TOP_COLORS[(index * 7 + 3) % RANDOM_TOP_COLORS.length];
  }

  return FRAME_PETAL_COLORS[(index * 5 + (origin === "corner-tr" ? 2 : 0)) % FRAME_PETAL_COLORS.length];
}

function specForIndex(index: number, delay: number): FallingPetalSpec {
  const origin = originForIndex(index);
  const size = SIZE_TIERS[(index * 5 + 2) % SIZE_TIERS.length];
  const opacity = OPACITIES[(index * 3 + 1) % OPACITIES.length];
  const fromCorner = origin !== "random-top";
  const depth = fromCorner ? (opacity === 0.75 ? 2 : 1) : opacity === 0.45 ? 0 : opacity === 0.6 ? 1 : 2;

  return {
    id: index + 1,
    origin,
    left: leftForOrigin(origin, index),
    startTop: startTopForOrigin(origin, index),
    rotStart: rotStartForOrigin(origin, index),
    rotEnd: 118 + ((index * 7) % 22),
    width: size.width,
    height: size.height,
    opacity,
    color: colorForOrigin(origin, index),
    zIndex: depth as 0 | 1 | 2,
    blur: fromCorner ? 0 : depth === 0 ? 0.45 : depth === 1 ? 0.25 : 0,
    duration: PETAL_CYCLE_S + (index % 5) * 0.8,
    delay: -delay,
    drift: origin === "corner-tl" ? 1 : origin === "corner-tr" ? -1 : index % 2 === 0 ? 1 : -1
  };
}

const gustSchedule = buildGustSchedule(FALLING_PETAL_COUNT);

export const FALLING_PETALS: FallingPetalSpec[] = gustSchedule.map((delay, index) =>
  specForIndex(index, delay)
);

export const CORNER_TL_PETALS = FALLING_PETALS.filter((petal) => petal.origin === "corner-tl");
export const CORNER_TR_PETALS = FALLING_PETALS.filter((petal) => petal.origin === "corner-tr");
export const RANDOM_TOP_PETALS = FALLING_PETALS.filter((petal) => petal.origin === "random-top");
