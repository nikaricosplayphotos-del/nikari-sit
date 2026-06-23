/** Plâncton bioluminescente — partículas que sobem em fluxos lentos e oscilam. */

export const PLANKTON_COUNT = 28;

export type PlanktonSpec = {
  id: number;
  left: string;
  size: number;
  color: string;
  opacity: number;
  duration: number;
  delay: number;
  drift: number;
  blur: number;
  z: 0 | 1 | 2;
};

const COLORS = ["#67e8f9", "#a5f3fc", "#7ff5e2", "#c8fbff", "#9fe6ff"] as const;
const OPACITIES = [0.7, 0.85, 1] as const;
const SIZE_TIERS = [4, 5, 6, 7, 8, 9, 10] as const;
const DRIFTS = [-14, -9, -5, 5, 9, 14] as const;

function specForIndex(index: number): PlanktonSpec {
  const depth = (index % OPACITIES.length) as 0 | 1 | 2;
  const opacity = OPACITIES[depth];

  return {
    id: index + 1,
    left: `${4 + ((index * 23 + 7) % 92)}%`,
    size: SIZE_TIERS[(index * 3 + 1) % SIZE_TIERS.length],
    color: COLORS[(index * 5 + 2) % COLORS.length],
    opacity,
    duration: 16 + ((index * 7) % 14),
    delay: -((index * 4.3) % 30),
    drift: DRIFTS[(index * 7 + 3) % DRIFTS.length],
    blur: depth === 0 ? 1.1 : depth === 1 ? 0.5 : 0,
    z: depth
  };
}

export const PLANKTON: PlanktonSpec[] = Array.from({ length: PLANKTON_COUNT }, (_, index) =>
  specForIndex(index)
);
