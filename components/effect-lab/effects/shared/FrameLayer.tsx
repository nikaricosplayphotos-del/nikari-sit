"use client";

import type { CSSProperties, ReactNode } from "react";
import type { EffectLabLayer } from "@/lib/effect-lab/types";
import { layerStyle } from "./layerUtils";

type FrameLayerProps = {
  layer: EffectLabLayer | undefined;
  className: string;
  fallbackOpacity?: number;
  children?: ReactNode;
  style?: CSSProperties;
};

export function FrameLayer({
  layer,
  className,
  fallbackOpacity = 1,
  children,
  style
}: FrameLayerProps) {
  const computed = layerStyle(layer, fallbackOpacity);

  if (!computed) {
    return null;
  }

  return (
    <div className={className} style={{ ...computed, ...style }} aria-hidden>
      {children}
    </div>
  );
}
