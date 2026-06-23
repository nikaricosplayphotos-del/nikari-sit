import type { CSSProperties } from "react";
import type { EffectLabLayer } from "@/lib/effect-lab/types";

export function findLayer(layers: EffectLabLayer[], id: string) {
  return layers.find((layer) => layer.id === id);
}

export function isLayerEnabled(layer: EffectLabLayer | undefined) {
  return Boolean(layer?.enabled);
}

export function layerOpacity(layer: EffectLabLayer | undefined, fallback = 1): number | undefined {
  if (!layer?.enabled) {
    return undefined;
  }

  return layer.transform.opacity ?? fallback;
}

export function layerStyle(layer: EffectLabLayer | undefined, fallbackOpacity = 1): CSSProperties | undefined {
  if (!layer?.enabled) {
    return undefined;
  }

  const transform = layer.transform;

  return {
    opacity: transform.opacity ?? fallbackOpacity,
    transform: `translate(${transform.x}%, ${transform.y}%) scale(${transform.scale}) rotate(${transform.rotation}deg)`
  };
}
