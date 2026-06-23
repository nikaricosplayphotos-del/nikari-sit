import type { CSSProperties, ReactNode } from "react";
import {
  FishSchoolSvg,
  SharkSilhouetteSvg,
  TurtleSilhouetteSvg
} from "./AbyssOceanSvg";
import { ABYSS_LIFE_SWIMMERS, type AbyssLifeCreature } from "./abyssLifeSwimmers";
import { creatureMotionVars } from "./abyssLifeRandom";

type AbyssalTideLifeProps = {
  prefix: "at-frame" | "atc-collaborator-card";
};

function SharkWake({ prefix }: { prefix: AbyssalTideLifeProps["prefix"] }) {
  return (
    <span className={`${prefix}__shark-wake`}>
      <span className={`${prefix}__wake-mote ${prefix}__wake-mote--1`} />
      <span className={`${prefix}__wake-mote ${prefix}__wake-mote--2`} />
      <span className={`${prefix}__wake-mote ${prefix}__wake-mote--3`} />
      <span className={`${prefix}__wake-mote ${prefix}__wake-mote--4`} />
    </span>
  );
}

function LifeCreature({
  creature,
  className
}: {
  creature: AbyssLifeCreature;
  className: string;
}): ReactNode {
  switch (creature) {
    case "turtle":
      return <TurtleSilhouetteSvg className={className} />;
    case "fish":
      return <FishSchoolSvg className={className} />;
    case "shark":
      return <SharkSilhouetteSvg className={className} />;
  }
}

export function AbyssalTideLife({ prefix }: AbyssalTideLifeProps) {
  return (
    <div className={`${prefix}__life`} aria-hidden>
      {ABYSS_LIFE_SWIMMERS.map((swimmer) => {
        const motion = creatureMotionVars(swimmer.id, swimmer.creature, {
          duration: swimmer.duration,
          delay: swimmer.delay,
          laneTop: swimmer.laneTop,
          scale: swimmer.scale
        });

        const swimmerStyle = motion.swimmerStyle as CSSProperties;
        const shapeStyle = motion.shapeStyle as CSSProperties;
        const isShark = swimmer.creature === "shark";

        return (
          <span key={swimmer.id} className={`${prefix}__life-lane`} style={{ top: motion.laneTop }}>
            <span
              className={[
                `${prefix}__life-swimmer`,
                `${prefix}__life-swimmer--${swimmer.creature}`,
                `${prefix}__life-swimmer--${motion.direction}`,
                `${prefix}__life-swimmer--${swimmer.creature}-${swimmer.variant}`
              ].join(" ")}
              style={swimmerStyle}
            >
              {isShark ? <SharkWake prefix={prefix} /> : null}
              <span
                className={`${prefix}__life-shape ${prefix}__life-shape--${swimmer.creature}`}
                style={shapeStyle}
              >
                <LifeCreature creature={swimmer.creature} className={`${prefix}__life-shape-svg`} />
              </span>
            </span>
          </span>
        );
      })}
    </div>
  );
}
