import type { AbyssLifeCreature } from "./abyssLifeSwimmers";

export type SwimDirection = "ltr" | "rtl";

/** Valor pseudo-aleatório estável (0–1) a partir do id — evita mismatch SSR/hidratação. */
export function stableUnit(id: string, salt = 0): number {
  let hash = salt;

  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }

  const x = Math.sin(hash) * 10000;
  return x - Math.floor(x);
}

const DURATION_FACTOR: Record<AbyssLifeCreature, number> = {
  turtle: 1.5,
  fish: 1.28,
  shark: 1.12
};

export function creatureMotionVars(
  id: string,
  creature: AbyssLifeCreature,
  base: { duration: number; delay: number; laneTop: string; scale: number }
) {
  const speed = stableUnit(id, 1);
  const spawn = stableUnit(id, 2);
  const lane = stableUnit(id, 3);
  const size = stableUnit(id, 4);
  const drift = stableUnit(id, 5);
  const facing = stableUnit(id, 6);

  const direction: SwimDirection = facing > 0.5 ? "rtl" : "ltr";
  const duration = base.duration * DURATION_FACTOR[creature] * (0.92 + speed * 0.48);
  const delay = -(spawn * duration * 0.94);
  const laneOffset = (lane - 0.5) * 12;
  const laneTop = `calc(${base.laneTop} + ${laneOffset.toFixed(2)}%)`;

  const swimmerStyle = {
    "--swim-duration": `${duration.toFixed(2)}s`,
    "--swim-delay": `${delay.toFixed(2)}s`
  };

  const shapeStyle: Record<string, string> = {
    "--creature-drift-duration": `${(4.5 + drift * 6.5).toFixed(2)}s`,
    "--creature-drift-y": `${(4 + drift * 10).toFixed(1)}px`
  };

  if (creature === "turtle" || creature === "shark") {
    const sizeBase = base.scale * (creature === "turtle" ? 0.86 : 0.82);
    shapeStyle["--life-scale"] = (sizeBase * (0.68 + size * 0.52)).toFixed(3);
  } else {
    shapeStyle["--life-scale"] = (base.scale * (0.9 + size * 0.18)).toFixed(3);
  }

  if (creature === "turtle") {
    shapeStyle["--turtle-flipper-duration"] = `${(2.8 + speed * 2.4).toFixed(2)}s`;
  }

  if (creature === "fish") {
    shapeStyle["--fish-wiggle-duration"] = `${(1.8 + speed * 1.6).toFixed(2)}s`;
  }

  if (creature === "shark") {
    shapeStyle["--shark-float-duration"] = `${(4.2 + drift * 5.8).toFixed(2)}s`;
    shapeStyle["--shark-float-y"] = `${(5 + drift * 11).toFixed(1)}px`;
    shapeStyle["--shark-tail-duration"] = `${(0.85 + speed * 1.1).toFixed(2)}s`;
  }

  return {
    direction,
    laneTop,
    swimmerStyle,
    shapeStyle
  };
}

/** @deprecated use creatureMotionVars */
export const sharkMotionVars = (
  id: string,
  base: { duration: number; delay: number; laneTop: string; scale: number }
) => creatureMotionVars(id, "shark", base);
