"use client";

import { themeIdFromRendererId } from "@/lib/effect-lab/themeSchemas";
import type { EffectLabPresetInstance } from "@/lib/effect-lab/types";
import { EffectLabRenderer } from "../effects/EffectRenderer";

type EffectLabVitrinePreviewProps = {
  preset: EffectLabPresetInstance;
  photoSrc: string;
  name: string;
  simulateHover: boolean;
};

/**
 * Showcase / Vitrine preview — how the frame appears in the public gallery,
 * before the card is clicked. Preview only: it reflects the live preset layers.
 */
export function EffectLabVitrinePreview({
  preset,
  photoSrc,
  name,
  simulateHover
}: EffectLabVitrinePreviewProps) {
  return (
    <article className={`el-vitrine ${simulateHover ? "is-hover" : ""}`}>
      <div className="el-vitrine__media">
        <EffectLabRenderer
          rendererId={preset.rendererId}
          layers={preset.layers}
          theme={preset.theme}
          themeId={themeIdFromRendererId(preset.rendererId)}
          photoSrc={photoSrc}
          simulateHover={simulateHover}
        />
      </div>
      <div className="el-vitrine__label">
        <span className="el-vitrine__name">{name}</span>
        <span className="el-vitrine__hint" aria-hidden>
          Ver perfil
        </span>
      </div>
    </article>
  );
}
