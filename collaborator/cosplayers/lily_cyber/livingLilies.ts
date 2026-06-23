/** Configuração do campo vivo — lírios com ciclo spawn → grow → peak → fade. */

export type LilyDepth = "back" | "mid" | "front";
export type LilyVariant = "open" | "semi" | "bud";

export type LivingLilyInstance = {
  id: string;
  depth: LilyDepth;
  variant: LilyVariant;
  leftPct: number;
  bottomPct: number;
  scale: number;
  widthMul: number;
  heightMul: number;
  tiltDeg: number;
  durationSec: number;
  delaySec: number;
  exitDriftPx: number;
  peakOpacity: number;
};

type SpawnSlot = {
  left: number;
  bottom: number;
  scaleBias: number;
};

/** Colunas reservadas aos side sprays — lírios vivos não spawnam aqui. */
export const LILY_SIDE_SPRAY_LEFT_MAX = 20;
export const LILY_SIDE_SPRAY_RIGHT_MIN = 80;

export function isSideSprayColumn(leftPct: number) {
  return leftPct <= LILY_SIDE_SPRAY_LEFT_MAX || leftPct >= LILY_SIDE_SPRAY_RIGHT_MIN;
}

/** Slots na base central — laterais livres para os side sprays. */
const SPAWN_SLOTS: Record<LilyDepth, SpawnSlot[]> = {
  back: [
    { left: 24, bottom: 2, scaleBias: 0.44 },
    { left: 38, bottom: 1, scaleBias: 0.4 },
    { left: 52, bottom: 3, scaleBias: 0.42 },
    { left: 62, bottom: 1, scaleBias: 0.41 },
    { left: 76, bottom: 2, scaleBias: 0.38 }
  ],
  mid: [
    { left: 22, bottom: 2, scaleBias: 0.54 },
    { left: 34, bottom: 1, scaleBias: 0.52 },
    { left: 48, bottom: 3, scaleBias: 0.55 },
    { left: 58, bottom: 1, scaleBias: 0.53 },
    { left: 66, bottom: 2, scaleBias: 0.52 },
    { left: 78, bottom: 1, scaleBias: 0.51 }
  ],
  front: [
    { left: 26, bottom: 1, scaleBias: 0.78 },
    { left: 36, bottom: 3, scaleBias: 0.82 },
    { left: 46, bottom: 0, scaleBias: 0.8 },
    { left: 54, bottom: 0, scaleBias: 0.79 },
    { left: 64, bottom: 2, scaleBias: 0.81 },
    { left: 74, bottom: 1, scaleBias: 0.79 }
  ]
};

const DEPTH_CONFIG: Record<
  LilyDepth,
  { maxConcurrent: number; duration: [number, number]; opacity: [number, number]; variants: LilyVariant[] }
> = {
  back: {
    maxConcurrent: 3,
    duration: [11, 17],
    opacity: [0.22, 0.38],
    variants: ["bud", "semi"]
  },
  mid: {
    maxConcurrent: 4,
    duration: [9, 14],
    opacity: [0.58, 0.78],
    variants: ["bud", "semi", "open"]
  },
  front: {
    maxConcurrent: 5,
    duration: [8, 13],
    opacity: [0.94, 1],
    variants: ["semi", "open", "open", "open"]
  }
};

const VARIANT_SIZE: Record<LilyVariant, { widthRem: number; heightRem: number }> = {
  open: { widthRem: 3.15, heightRem: 3.95 },
  semi: { widthRem: 2.55, heightRem: 3.45 },
  bud: { widthRem: 1.95, heightRem: 2.75 }
};

let lilyIdCounter = 0;

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function pickVariant(depth: LilyDepth): LilyVariant {
  const pool = DEPTH_CONFIG[depth].variants;
  return pool[Math.floor(Math.random() * pool.length)]!;
}

function pickSlot(depth: LilyDepth): SpawnSlot {
  const slots = SPAWN_SLOTS[depth].filter((slot) => !isSideSprayColumn(slot.left));
  const pool = slots.length > 0 ? slots : SPAWN_SLOTS[depth];
  return pool[Math.floor(Math.random() * pool.length)]!;
}

function safeLeftPct(slot: SpawnSlot): number {
  const leftPct = Math.min(97, Math.max(2, slot.left + rand(-1.5, 1.5)));
  if (!isSideSprayColumn(leftPct)) return leftPct;
  return slot.left <= 50
    ? LILY_SIDE_SPRAY_LEFT_MAX + rand(2, 6)
    : LILY_SIDE_SPRAY_RIGHT_MIN - rand(2, 6);
}

export function getLilyVariantSize(variant: LilyVariant) {
  return VARIANT_SIZE[variant];
}

export function getDepthMaxConcurrent(depth: LilyDepth) {
  return DEPTH_CONFIG[depth].maxConcurrent;
}

/** Cria uma instância com variação natural (posição, timing, inclinação, escala). */
export function createLivingLily(
  depth: LilyDepth,
  options?: { initialDelaySec?: number; respawn?: boolean }
): LivingLilyInstance {
  const slot = pickSlot(depth);
  const config = DEPTH_CONFIG[depth];
  const id = `lc-lily-${depth}-${++lilyIdCounter}-${Math.random().toString(36).slice(2, 7)}`;

  const delaySec =
    options?.initialDelaySec ??
    (options?.respawn ? rand(0.55, 2.4) : rand(0.35, 3.4));

  return {
    id,
    depth,
    variant: pickVariant(depth),
    leftPct: safeLeftPct(slot),
    bottomPct: 0,
    scale: slot.scaleBias * rand(0.72, 1.22),
    widthMul: rand(0.82, 1.16),
    heightMul: rand(0.78, 1.26),
    tiltDeg: rand(-6, 6),
    durationSec: rand(config.duration[0], config.duration[1]),
    delaySec,
    exitDriftPx: rand(-8, 8),
    peakOpacity: rand(config.opacity[0], config.opacity[1])
  };
}

export function respawnDelayMs(depth: LilyDepth) {
  switch (depth) {
    case "back":
      return rand(700, 2400);
    case "mid":
      return rand(550, 2000);
    case "front":
      return rand(400, 1700);
  }
}
