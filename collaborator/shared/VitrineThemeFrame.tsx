"use client";

import { usePublishedThemeConfig } from "@/lib/themes/usePublishedThemeConfig";
import { ORGANIC_LILY_FRAME_PRESET } from "@/lib/effect-lab/presets/organic-lily-frame";
import { SPIRIT_BLOSSOM_FRAME_PRESET } from "@/lib/effect-lab/presets/spirit-blossom-frame";
import { ABYSSAL_TIDE_PRESET } from "@/lib/effect-lab/presets/abyssal-tide";
import type { EffectLabLayer, EffectLabRendererId } from "@/lib/effect-lab/types";
import { EffectLabRenderer } from "@/components/effect-lab/effects/EffectRenderer";

type VitrineThemeFrameDef = {
  rendererId: EffectLabRendererId;
  layers: EffectLabLayer[];
};

const THEME_FRAMES: Record<string, VitrineThemeFrameDef> = {
  "celestial-lily": {
    rendererId: ORGANIC_LILY_FRAME_PRESET.rendererId,
    layers: ORGANIC_LILY_FRAME_PRESET.defaultLayers
  },
  "spirit-blossom": {
    rendererId: SPIRIT_BLOSSOM_FRAME_PRESET.rendererId,
    layers: SPIRIT_BLOSSOM_FRAME_PRESET.defaultLayers
  },
  "abyssal-tide": {
    rendererId: ABYSSAL_TIDE_PRESET.rendererId,
    layers: ABYSSAL_TIDE_PRESET.defaultLayers
  }
};

export function getVitrineThemeFrameId(themeId: string | null | undefined): string | null {
  if (themeId && themeId in THEME_FRAMES) {
    return themeId;
  }
  return null;
}

type VitrineThemeFrameProps = {
  themeId: string;
  photoSrc?: string | null;
};

export function VitrineThemeFrame({ themeId, photoSrc }: VitrineThemeFrameProps) {
  const def = THEME_FRAMES[themeId];
  const { config } = usePublishedThemeConfig(themeId);
  if (!def) {
    return null;
  }

  return (
    <div className="vitrine-theme-frame" data-vitrine-theme={themeId}>
      <EffectLabRenderer
        rendererId={def.rendererId}
        layers={config?.layers ?? def.layers}
        theme={config?.theme}
        themeId={themeId}
        photoSrc={photoSrc}
        simulateHover
      />
    </div>
  );
}
