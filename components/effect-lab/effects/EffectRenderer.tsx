"use client";

import { memo, useLayoutEffect, useMemo, useRef, type ComponentType } from "react";
import { applyThemeTokensToElement, themeTokensToCssStyle } from "@/lib/effect-lab/themeStyle";
import { themeIdFromRendererId } from "@/lib/effect-lab/themeSchemas";
import type { EffectLabLayer, EffectLabRendererId, EffectLabThemeTokens } from "@/lib/effect-lab/types";
import type { ThemeId } from "@/lib/themes/types";
import { OrganicLilyFrameRenderer } from "./organic-lily-frame/OrganicLilyFrameRenderer";
import { SpiritBlossomFrameRenderer } from "./spirit-blossom-frame/SpiritBlossomFrameRenderer";
import { AbyssalTideRenderer } from "./abyssal-tide/AbyssalTideRenderer";
import { CollaboratorLegendRenderer } from "./collaborator-legend/CollaboratorLegendRenderer";

export type EffectRendererProps = {
  layers: EffectLabLayer[];
  photoSrc?: string | null;
  simulateHover?: boolean;
  theme?: EffectLabThemeTokens | null;
  themeId?: ThemeId | null;
};

const RENDERERS: Record<EffectLabRendererId, ComponentType<Omit<EffectRendererProps, "theme" | "themeId">>> = {
  "organic-lily-frame": OrganicLilyFrameRenderer,
  "spirit-blossom-frame": SpiritBlossomFrameRenderer,
  "abyssal-tide": AbyssalTideRenderer,
  "collaborator-legend": CollaboratorLegendRenderer
};

const MemoOrganicLilyFrameRenderer = memo(OrganicLilyFrameRenderer);
const MemoSpiritBlossomFrameRenderer = memo(SpiritBlossomFrameRenderer);
const MemoAbyssalTideRenderer = memo(AbyssalTideRenderer);
const MemoCollaboratorLegendRenderer = memo(CollaboratorLegendRenderer);

const MEMO_RENDERERS: Record<
  EffectLabRendererId,
  ComponentType<Omit<EffectRendererProps, "theme" | "themeId">>
> = {
  "organic-lily-frame": MemoOrganicLilyFrameRenderer,
  "spirit-blossom-frame": MemoSpiritBlossomFrameRenderer,
  "abyssal-tide": MemoAbyssalTideRenderer,
  "collaborator-legend": MemoCollaboratorLegendRenderer
};

export function EffectLabRenderer({
  rendererId,
  layers,
  photoSrc,
  simulateHover,
  theme,
  themeId
}: EffectRendererProps & { rendererId: EffectLabRendererId }) {
  const ref = useRef<HTMLDivElement>(null);
  const Component = MEMO_RENDERERS[rendererId] ?? MemoOrganicLilyFrameRenderer;
  const resolvedThemeId = themeId ?? themeIdFromRendererId(rendererId);
  const tokenKey = useMemo(() => JSON.stringify(theme ?? {}), [theme]);
  const initialStyle = useMemo(
    () => (resolvedThemeId ? themeTokensToCssStyle(resolvedThemeId, theme) : undefined),
    [resolvedThemeId, tokenKey]
  );

  useLayoutEffect(() => {
    if (!ref.current || !resolvedThemeId) {
      return;
    }

    applyThemeTokensToElement(ref.current, resolvedThemeId, theme);
  }, [resolvedThemeId, tokenKey, theme]);

  return (
    <div ref={ref} className="effect-lab-renderer-root" style={initialStyle}>
      <Component layers={layers} photoSrc={photoSrc} simulateHover={simulateHover} />
    </div>
  );
}
