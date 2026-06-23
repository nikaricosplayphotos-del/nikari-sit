"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  LilyPetalMarkSvg,
  LilySideSprayBackSvg,
  LilySideSprayFrontSvg,
  LilySideSprayMidSvg
} from "./CelestialFloraSvg";
import "./celestial-garden-art.css";

export type CelestialGardenArtProps = {
  /** Caminho da arte em /public — substitua pelo arquivo real quando disponível. */
  backgroundSrc?: string;
  backgroundAlt?: string;
  /** Quantidade de pétalas simultâneas no sistema de partículas. */
  petalCount?: number;
  /** Multiplicador da oscilação lateral (1 = padrão ~20px). */
  windStrength?: number;
  objectPosition?: string;
  className?: string;
};

type PetalParticle = {
  id: string;
  leftPct: number;
  width: number;
  height: number;
  peakOpacity: number;
  duration: number;
  delay: number;
  rotation: number;
  color: string;
};

const DEFAULT_BG = "/images/collaborator/lily-cyber/celestial-garden-art.png";
const PETAL_COLORS = ["#f8fafc", "#bae6fd", "#7dd3fc", "#ddd6fe", "#fde68a", "#60a5fa"] as const;

const SIDE_LILIES = [
  { side: "left" as const, depth: "back" as const, delay: 0.15, peakScale: 1.06, breatheDelay: 2.1 },
  { side: "left" as const, depth: "mid" as const, delay: 0.35, peakScale: 1.1, breatheDelay: 2.4 },
  { side: "left" as const, depth: "front" as const, delay: 0.55, peakScale: 1.14, breatheDelay: 2.8 },
  { side: "right" as const, depth: "back" as const, delay: 0.25, peakScale: 1.05, breatheDelay: 2.2 },
  { side: "right" as const, depth: "mid" as const, delay: 0.45, peakScale: 1.09, breatheDelay: 2.5 },
  { side: "right" as const, depth: "front" as const, delay: 0.65, peakScale: 1.12, breatheDelay: 2.9 }
] as const;

let petalSeed = 0;

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function createPetalParticle(): PetalParticle {
  const width = rand(12, 26);
  return {
    id: `cga-petal-${++petalSeed}-${Math.random().toString(36).slice(2, 7)}`,
    leftPct: rand(4, 96),
    width,
    height: width * rand(1.35, 1.75),
    peakOpacity: rand(0.52, 0.92),
    duration: rand(7, 12),
    delay: rand(0, 2.5),
    rotation: rand(-32, 48),
    color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]!
  };
}

function createPetalBatch(count: number): PetalParticle[] {
  const stagger = 10 / Math.max(count, 1);
  return Array.from({ length: count }, (_, index) => {
    const petal = createPetalParticle();
    petal.delay = index * stagger + rand(0, 0.8);
    return petal;
  });
}

function SideLilySvg({ depth }: { depth: (typeof SIDE_LILIES)[number]["depth"] }) {
  switch (depth) {
    case "back":
      return <LilySideSprayBackSvg className="celestial-garden-art__side-lily-svg" />;
    case "mid":
      return <LilySideSprayMidSvg className="celestial-garden-art__side-lily-svg" />;
    case "front":
      return <LilySideSprayFrontSvg className="celestial-garden-art__side-lily-svg" />;
  }
}

type SideLilyBloomProps = {
  side: (typeof SIDE_LILIES)[number]["side"];
  depth: (typeof SIDE_LILIES)[number]["depth"];
  delay: number;
  peakScale: number;
  breatheDelay: number;
  reducedMotion: boolean;
};

function SideLilyBloom({ side, depth, delay, peakScale, breatheDelay, reducedMotion }: SideLilyBloomProps) {
  const [bloomed, setBloomed] = useState(reducedMotion);

  const sideClass =
    side === "left" ? "celestial-garden-art__side-lily--left" : "celestial-garden-art__side-lily--right";

  const lily = <SideLilySvg depth={depth} />;

  return (
    <div
      className={`celestial-garden-art__side-lily celestial-garden-art__side-lily--${depth} ${sideClass}`}
      style={side === "right" ? { transform: "scaleX(-1)" } : undefined}
    >
      <motion.div
        className="celestial-garden-art__side-lily-grow"
        initial={{ scaleY: reducedMotion ? 1 : 0 }}
        animate={{ scaleY: peakScale }}
        onAnimationComplete={() => {
          if (!reducedMotion) setBloomed(true);
        }}
        transition={
          reducedMotion
            ? { duration: 0.01 }
            : { duration: 2.6, delay, ease: [0.22, 1, 0.36, 1] }
        }
        style={{ transformOrigin: "50% 100%", height: "100%", willChange: "transform" }}
      >
        {bloomed && !reducedMotion ? (
          <motion.div
            animate={{ scaleY: [1, 1.035, 1] }}
            transition={{
              duration: 3.6,
              delay: breatheDelay,
              ease: "easeInOut",
              repeat: Infinity
            }}
            style={{ transformOrigin: "50% 100%", height: "100%", willChange: "transform" }}
          >
            {lily}
          </motion.div>
        ) : (
          lily
        )}
      </motion.div>
    </div>
  );
}

type FloatingPetalProps = {
  petal: PetalParticle;
  windStrength: number;
  reducedMotion: boolean;
  onLifeEnd: (id: string) => void;
};

function FloatingPetal({ petal, windStrength, reducedMotion, onLifeEnd }: FloatingPetalProps) {
  const wind = 20 * windStrength;

  if (reducedMotion) {
    return (
      <span
        className="celestial-garden-art__petal"
        style={{
          left: `${petal.leftPct}%`,
          width: petal.width,
          height: petal.height,
          opacity: petal.peakOpacity * 0.65,
          transform: `rotate(${petal.rotation}deg)`,
          ["--cga-petal-color" as string]: petal.color
        }}
      >
        <LilyPetalMarkSvg className="celestial-garden-art__petal-svg" />
      </span>
    );
  }

  return (
    <motion.span
      className="celestial-garden-art__petal"
      style={{
        left: `${petal.leftPct}%`,
        width: petal.width,
        height: petal.height,
        ["--cga-petal-color" as string]: petal.color
      }}
      initial={{ opacity: 0, y: "-10%", x: 0, rotate: petal.rotation, scale: 0.65 }}
      animate={{
        opacity: [0, 0.2, 0.55, petal.peakOpacity, petal.peakOpacity, petal.peakOpacity * 0.7, 0.25, 0],
        y: ["-10%", "-8%", "-4%", "0%", "38%", "68%", "92%", "108%"],
        x: [0, wind * 0.2, wind * 0.35, wind * 0.5, wind, -wind * 0.85, -wind * 0.4, 0],
        rotate: [
          petal.rotation,
          petal.rotation + 8,
          petal.rotation + 16,
          petal.rotation + 28,
          petal.rotation + 58,
          petal.rotation + 88,
          petal.rotation + 104,
          petal.rotation + 120
        ],
        scale: [0.65, 0.74, 0.86, 0.95, 1, 0.98, 0.92, 0.86]
      }}
      transition={{
        duration: petal.duration,
        delay: petal.delay,
        ease: [0.42, 0, 0.58, 1],
        times: [0, 0.06, 0.14, 0.22, 0.72, 0.84, 0.94, 1]
      }}
      onAnimationComplete={() => onLifeEnd(petal.id)}
    >
      <LilyPetalMarkSvg className="celestial-garden-art__petal-svg" />
    </motion.span>
  );
}

/** Arte de fundo + lírios laterais florescendo + partículas de pétalas com vento. */
export function CelestialGardenArt({
  backgroundSrc = DEFAULT_BG,
  backgroundAlt = "Jardim celestial de lírios",
  petalCount = 26,
  windStrength = 1,
  objectPosition = "center 42%",
  className = ""
}: CelestialGardenArtProps) {
  const reducedMotion = useReducedMotion();
  const [bgVisible, setBgVisible] = useState(true);
  const [petals, setPetals] = useState<PetalParticle[]>(() => createPetalBatch(petalCount));
  const respawnTimeouts = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clampedWind = useMemo(() => Math.min(2.5, Math.max(0.15, windStrength)), [windStrength]);
  const clampedCount = useMemo(() => Math.min(80, Math.max(1, Math.round(petalCount))), [petalCount]);

  useEffect(() => {
    setPetals(createPetalBatch(clampedCount));
  }, [clampedCount]);

  useEffect(() => {
    return () => {
      respawnTimeouts.current.forEach(clearTimeout);
      respawnTimeouts.current = [];
    };
  }, []);

  const handlePetalLifeEnd = useCallback(
    (id: string) => {
      if (reducedMotion) return;

      setPetals((current) => current.filter((petal) => petal.id !== id));

      const timeout = setTimeout(() => {
        setPetals((current) => [...current, createPetalParticle()]);
      }, rand(180, 900));

      respawnTimeouts.current.push(timeout);
    },
    [reducedMotion]
  );

  return (
    <div className={`celestial-garden-art ${className}`.trim()} aria-hidden>
      <div className="celestial-garden-art__bg">
        {bgVisible ? (
          <Image
            src={backgroundSrc}
            alt={backgroundAlt}
            fill
            priority
            sizes="(max-width: 1180px) calc(100vw - 32px), 1180px"
            className="celestial-garden-art__bg-img"
            style={{ objectPosition }}
            onError={() => setBgVisible(false)}
          />
        ) : null}
      </div>

      <div className="celestial-garden-art__vignette" />

      <div className="celestial-garden-art__side-lilies">
        {SIDE_LILIES.map(({ side, depth, delay, peakScale, breatheDelay }) => (
          <SideLilyBloom
            key={`${side}-${depth}`}
            side={side}
            depth={depth}
            delay={delay}
            peakScale={peakScale}
            breatheDelay={breatheDelay}
            reducedMotion={Boolean(reducedMotion)}
          />
        ))}
      </div>

      <div className="celestial-garden-art__petals">
        {petals.map((petal) => (
          <FloatingPetal
            key={petal.id}
            petal={petal}
            windStrength={clampedWind}
            reducedMotion={Boolean(reducedMotion)}
            onLifeEnd={handlePetalLifeEnd}
          />
        ))}
      </div>
    </div>
  );
}
