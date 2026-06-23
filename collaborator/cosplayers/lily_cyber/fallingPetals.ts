/** Pétalas de lírio em queda — fluxo contínuo, alta visibilidade (7–12s). */

export const FALLING_LILY_PETAL_COUNT = 26;

export type LilyPetalOrigin = "top" | "top-left" | "top-right";

export type FallingLilyPetalSpec = {
  id: number;
  origin: LilyPetalOrigin;
  left: string;
  startTop: string;
  rotStart: number;
  rotEnd: number;
  width: number;
  height: number;
  opacity: number;
  color: string;
  zIndex: 0 | 1 | 2;
  duration: number;
  delay: number;
  drift: -1 | 1;
};

const LILY_PETAL_COLORS = ["#f8fafc", "#bae6fd", "#7dd3fc", "#ddd6fe", "#fde68a", "#60a5fa"] as const;
const OPACITIES = [0.72, 0.82, 0.92] as const;

const SIZE_TIERS: ReadonlyArray<{ width: number; height: number }> = [
  { width: 14, height: 22 },
  { width: 16, height: 26 },
  { width: 18, height: 28 },
  { width: 20, height: 32 },
  { width: 22, height: 36 },
  { width: 24, height: 38 },
  { width: 26, height: 42 }
];

function originForIndex(index: number): LilyPetalOrigin {
  if (index % 7 === 0) return "top-left";
  if (index % 7 === 1) return "top-right";
  return "top";
}

function leftForOrigin(origin: LilyPetalOrigin, index: number): string {
  switch (origin) {
    case "top-left":
      return `${4 + ((index * 11) % 18)}%`;
    case "top-right":
      return `${78 + ((index * 9) % 16)}%`;
    case "top":
      return `${14 + ((index * 17 + 5) % 72)}%`;
  }
}

function startTopForIndex(index: number): string {
  return `${-2 - (index % 3)}%`;
}

function specForIndex(index: number, delay: number): FallingLilyPetalSpec {
  const origin = originForIndex(index);
  const size = SIZE_TIERS[(index * 3 + 1) % SIZE_TIERS.length];
  const opacity = OPACITIES[(index * 5 + 2) % OPACITIES.length];

  return {
    id: index + 1,
    origin,
    left: leftForOrigin(origin, index),
    startTop: startTopForIndex(index),
    rotStart: -28 + ((index * 7) % 18),
    rotEnd: 48 + ((index * 11) % 36),
    width: size.width,
    height: size.height,
    opacity,
    color: LILY_PETAL_COLORS[(index * 4 + 1) % LILY_PETAL_COLORS.length],
    zIndex: opacity >= 0.92 ? 2 : opacity >= 0.82 ? 1 : 0,
    duration: 7 + (index % 6) + (index % 3) * 0.5,
    delay,
    drift: index % 2 === 0 ? 1 : -1
  };
}

const staggerStep = 10.5 / FALLING_LILY_PETAL_COUNT;

export const FALLING_LILY_PETALS: FallingLilyPetalSpec[] = Array.from(
  { length: FALLING_LILY_PETAL_COUNT },
  (_, index) => specForIndex(index, index * staggerStep)
);
