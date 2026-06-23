/** Lírios vivos nas bordas da moldura retrato — só periferia, invasão máx ~8%. */

import {
  isSideSprayColumn,
  LILY_SIDE_SPRAY_LEFT_MAX,
  LILY_SIDE_SPRAY_RIGHT_MIN,
  type LilyVariant
} from "./livingLilies";

export type FrameLilyDepth = "back" | "mid" | "front";

export type FrameLilyInstance = {
  id: string;
  depth: FrameLilyDepth;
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

type FrameSlot = {
  left: number;
  bottom: number;
  scaleBias: number;
};

/** Base central — fora das colunas dos side sprays laterais. */
const FRAME_SLOTS: Record<FrameLilyDepth, FrameSlot[]> = {
  back: [
    { left: 26, bottom: 0, scaleBias: 0.32 },
    { left: 40, bottom: 2, scaleBias: 0.3 },
    { left: 54, bottom: 1, scaleBias: 0.31 },
    { left: 68, bottom: 0, scaleBias: 0.29 }
  ],
  mid: [
    { left: 24, bottom: 0, scaleBias: 0.4 },
    { left: 36, bottom: 2, scaleBias: 0.42 },
    { left: 50, bottom: 1, scaleBias: 0.41 },
    { left: 64, bottom: 0, scaleBias: 0.4 },
    { left: 76, bottom: 2, scaleBias: 0.39 }
  ],
  front: [
    { left: 28, bottom: 0, scaleBias: 0.48 },
    { left: 38, bottom: 2, scaleBias: 0.5 },
    { left: 48, bottom: 1, scaleBias: 0.49 },
    { left: 58, bottom: 0, scaleBias: 0.48 },
    { left: 68, bottom: 2, scaleBias: 0.47 },
    { left: 78, bottom: 1, scaleBias: 0.46 }
  ]
};

const FRAME_DEPTH_CONFIG: Record<
  FrameLilyDepth,
  { maxConcurrent: number; duration: [number, number]; opacity: [number, number]; variants: LilyVariant[] }
> = {
  back: {
    maxConcurrent: 2,
    duration: [11, 17],
    opacity: [0.2, 0.34],
    variants: ["bud", "semi"]
  },
  mid: {
    maxConcurrent: 2,
    duration: [10, 15],
    opacity: [0.42, 0.62],
    variants: ["bud", "semi", "open"]
  },
  front: {
    maxConcurrent: 3,
    duration: [9, 14],
    opacity: [0.72, 0.92],
    variants: ["semi", "open", "open"]
  }
};

const FRAME_VARIANT_SIZE: Record<LilyVariant, { widthRem: number; heightRem: number }> = {
  open: { widthRem: 1.55, heightRem: 1.95 },
  semi: { widthRem: 1.28, heightRem: 1.72 },
  bud: { widthRem: 1, heightRem: 1.38 }
};

let frameLilyIdCounter = 0;

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function pickVariant(depth: FrameLilyDepth): LilyVariant {
  const pool = FRAME_DEPTH_CONFIG[depth].variants;
  return pool[Math.floor(Math.random() * pool.length)]!;
}

function pickSlot(depth: FrameLilyDepth): FrameSlot {
  const slots = FRAME_SLOTS[depth].filter((slot) => !isSideSprayColumn(slot.left));
  const pool = slots.length > 0 ? slots : FRAME_SLOTS[depth];
  return pool[Math.floor(Math.random() * pool.length)]!;
}

function safeFrameLeftPct(slot: FrameSlot): number {
  const leftPct = Math.min(100, Math.max(0, slot.left + rand(-1, 1)));
  if (!isSideSprayColumn(leftPct)) return leftPct;
  return slot.left <= 50
    ? LILY_SIDE_SPRAY_LEFT_MAX + rand(1.5, 4)
    : LILY_SIDE_SPRAY_RIGHT_MIN - rand(1.5, 4);
}

export function getFrameLilyVariantSize(variant: LilyVariant) {
  return FRAME_VARIANT_SIZE[variant];
}

export function getFrameDepthMaxConcurrent(depth: FrameLilyDepth) {
  return FRAME_DEPTH_CONFIG[depth].maxConcurrent;
}

export function createFrameLily(
  depth: FrameLilyDepth,
  options?: { initialDelaySec?: number; respawn?: boolean }
): FrameLilyInstance {
  const slot = pickSlot(depth);
  const config = FRAME_DEPTH_CONFIG[depth];
  const id = `clpf-lily-${depth}-${++frameLilyIdCounter}-${Math.random().toString(36).slice(2, 7)}`;

  const delaySec =
    options?.initialDelaySec ??
    (options?.respawn ? rand(0.6, 2.2) : rand(0.4, 2.8));

  const leftPct = safeFrameLeftPct(slot);

  return {
    id,
    depth,
    variant: pickVariant(depth),
    leftPct,
    bottomPct: 0,
    scale: slot.scaleBias * rand(0.75, 1.18),
    widthMul: rand(0.84, 1.14),
    heightMul: rand(0.8, 1.2),
    tiltDeg: rand(-6, 6),
    durationSec: rand(config.duration[0], config.duration[1]),
    delaySec,
    exitDriftPx: rand(-5, 5),
    peakOpacity: rand(config.opacity[0], config.opacity[1])
  };
}

export function frameLilyRespawnDelayMs(depth: FrameLilyDepth) {
  switch (depth) {
    case "back":
      return rand(800, 2600);
    case "mid":
      return rand(650, 2200);
    case "front":
      return rand(500, 1800);
  }
}
