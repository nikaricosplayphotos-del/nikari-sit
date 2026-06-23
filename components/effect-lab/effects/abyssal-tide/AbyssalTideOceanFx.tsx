import { AbyssalTideLife } from "./AbyssalTideLife";
import { OceanCurrentSvg } from "./AbyssOceanSvg";

type AbyssalTideOceanFxProps = {
  prefix: "at-frame" | "atc-collaborator-card";
  instanceId?: string;
};

export function AbyssalTideOceanFx({ prefix, instanceId = "fx" }: AbyssalTideOceanFxProps) {
  const currentA = `${instanceId}-a`;
  const currentB = `${instanceId}-b`;

  return (
    <>
      <div className={`${prefix}__caustics`} />
      {prefix === "atc-collaborator-card" ? (
        <>
          <div className={`${prefix}__glow ${prefix}__glow--left`} />
          <div className={`${prefix}__glow ${prefix}__glow--right`} />
        </>
      ) : null}
      <AbyssalTideLife prefix={prefix} />
      <div className={`${prefix}__currents`}>
        <span className={`${prefix}__current ${prefix}__current--a`}>
          <OceanCurrentSvg instanceId={currentA} className={`${prefix}__current-svg`} />
        </span>
        <span className={`${prefix}__current ${prefix}__current--b`}>
          <OceanCurrentSvg instanceId={currentB} className={`${prefix}__current-svg`} />
        </span>
        <span className={`${prefix}__current-streak ${prefix}__current-streak--1`} />
        <span className={`${prefix}__current-streak ${prefix}__current-streak--2`} />
        <span className={`${prefix}__current-streak ${prefix}__current-streak--3`} />
        <span className={`${prefix}__current-streak ${prefix}__current-streak--4`} />
      </div>
    </>
  );
}
