import type { EffectLabLayer, EffectLabLayerKind } from "./types";
import { DEFAULT_LAYER_TRANSFORM } from "./types";

export function makeLayer(
  id: string,
  kind: EffectLabLayerKind,
  label: string,
  opacity = 1,
  enabled = true
): EffectLabLayer {
  return {
    id,
    kind,
    label,
    enabled,
    transform: { ...DEFAULT_LAYER_TRANSFORM, opacity }
  };
}
