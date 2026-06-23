import type { ComponentType } from "react";
import type { EffectLabLayer } from "@/lib/effect-lab/types";
import type { CollaboratorCosplayerConfig, CollaboratorProfileHeaderProps } from "@/collaborator/shared/types";

/**
 * Theme System — foundation contract (Phase 0).
 *
 * A Theme is the primary visual unit. It owns its Card (full profile experience),
 * Frame (gallery/studio representation), Preview (thumbnail), shared Assets, Metadata
 * and the layer schema that drives both Card and Frame.
 *
 * This module is additive: it does not yet replace the legacy Effect Lab / collaborator
 * resolution paths. It establishes the seam the migration will grow into.
 */

export type ThemeId = string;

/**
 * - `full`  → owns Card + Frame + Preview (e.g. Spirit Blossom, Celestial Lily, Abyssal Tide).
 * - `badge` → owns Frame + Preview only, no profile card (collaborator recognition borders).
 */
export type ThemeKind = "full" | "badge";

/** Props every Frame renderer accepts (matches the legacy Effect Lab renderer contract). */
export type ThemeFrameProps = {
  layers: EffectLabLayer[];
  photoSrc?: string | null;
  simulateHover?: boolean;
};

/** SVG asset component shared by Card and Frame (single source of truth for decorative art). */
export type ThemeAssetSvg = ComponentType<{ className?: string }>;

export type ThemeAssets = {
  /** Decorative SVG components consumed by BOTH the Card and the Frame. */
  svg?: Record<string, ThemeAssetSvg>;
  /** Particle / spec data (e.g. falling petals, plankton). */
  particles?: Record<string, unknown>;
};

export type ThemeMetadata = {
  name: string;
  description: string;
  emoji: string;
  /** Primary accent color used across studio chrome and previews. */
  accent: string;
};

export type ThemeManifest = {
  id: ThemeId;
  kind: ThemeKind;
  metadata: ThemeMetadata;
  /** Card-side configuration (full themes only). */
  config?: CollaboratorCosplayerConfig;
  /** Shared decorative assets. */
  assets?: ThemeAssets;
  /** Default layer schema — shared by Card, Frame and the studio editor. */
  layers: EffectLabLayer[];
  animations?: {
    /** Class toggled to pause ambient animation (viewport/lightbox). */
    pauseClass?: string;
  };
  /** Full profile card. Required when `kind === "full"`. */
  Card?: ComponentType<CollaboratorProfileHeaderProps>;
  /** Gallery + studio representation. */
  Frame: ComponentType<ThemeFrameProps>;
  /** Static thumbnail for pickers/galleries. */
  Preview: ComponentType;
};
