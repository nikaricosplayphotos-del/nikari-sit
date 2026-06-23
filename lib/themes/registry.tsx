import { EFFECT_LAB_CATEGORIES } from "@/lib/effect-lab/categories";

import { LilyCyberProfileHeaderCard, lilyCyberCollaboratorConfig } from "@/collaborator/cosplayers/lily_cyber";
import { SayuriLlyProfileHeaderCard, sayuriLlyCollaboratorConfig } from "@/collaborator/cosplayers/sayuri_lly";
import { AbyssalTideProfileHeaderCard, abyssalTideCollaboratorConfig } from "@/collaborator/cosplayers/abyssal_tide";

import {
  FloralFrameCornerSvg,
  FloralFrameLineAccentSvg,
  SakuraPetalMarkSvg
} from "@/collaborator/cosplayers/sayuri_lly/SpiritFloraSvg";
import {
  LilyFrameCornerSvg,
  LilyFrameLineAccentSvg,
  LilyPetalMarkSvg
} from "@/collaborator/cosplayers/lily_cyber/CelestialFloraSvg";
import { AbyssFrameAccentSvg, AbyssFrameCornerSvg } from "@/components/effect-lab/effects/abyssal-tide/AbyssOceanSvg";

import { OrganicLilyFrameRenderer } from "@/components/effect-lab/effects/organic-lily-frame/OrganicLilyFrameRenderer";
import { OrganicLilyFrameThumbnail } from "@/components/effect-lab/effects/organic-lily-frame/OrganicLilyFrameThumbnail";
import { SpiritBlossomFrameRenderer } from "@/components/effect-lab/effects/spirit-blossom-frame/SpiritBlossomFrameRenderer";
import { SpiritBlossomFrameThumbnail } from "@/components/effect-lab/effects/spirit-blossom-frame/SpiritBlossomFrameThumbnail";
import { AbyssalTideRenderer } from "@/components/effect-lab/effects/abyssal-tide/AbyssalTideRenderer";
import { AbyssalTideThumbnail } from "@/components/effect-lab/effects/abyssal-tide/AbyssalTideThumbnail";

import { CollaboratorLegendRenderer } from "@/components/effect-lab/effects/collaborator-legend/CollaboratorLegendRenderer";
import { CollaboratorLegendThumbnail } from "@/components/effect-lab/effects/collaborator-legend/CollaboratorLegendThumbnail";

import { ORGANIC_LILY_FRAME_PRESET } from "@/lib/effect-lab/presets/organic-lily-frame";
import { SPIRIT_BLOSSOM_FRAME_PRESET } from "@/lib/effect-lab/presets/spirit-blossom-frame";
import { ABYSSAL_TIDE_PRESET } from "@/lib/effect-lab/presets/abyssal-tide";
import { COLLABORATOR_LEGEND_PRESET } from "@/lib/effect-lab/presets/collaborator-legend";
import type { EffectLabPresetDefinition } from "@/lib/effect-lab/types";

import type { ThemeFrameProps, ThemeId, ThemeKind, ThemeManifest } from "./types";

const BORDER_ACCENT = EFFECT_LAB_CATEGORIES["collaborator-borders"].accent;

type BadgeEntry = {
  id: ThemeId;
  variant: "collaborator-legend";
  Frame: ThemeManifest["Frame"];
  preset: EffectLabPresetDefinition;
};

const BADGE_THEMES: BadgeEntry[] = [
  { id: "collaborator-legend", variant: "collaborator-legend", Frame: CollaboratorLegendRenderer, preset: COLLABORATOR_LEGEND_PRESET }
];

function badgePreview(_variant: "collaborator-legend") {
  return function CollaboratorLegendBadgePreview() {
    return <CollaboratorLegendThumbnail />;
  };
}

const FULL_THEMES: ThemeManifest[] = [
  {
    id: "celestial-lily",
    kind: "full",
    metadata: {
      name: "Celestial Lily",
      description: lilyCyberCollaboratorConfig.description,
      emoji: EFFECT_LAB_CATEGORIES.organic.emoji,
      accent: EFFECT_LAB_CATEGORIES.organic.accent
    },
    config: lilyCyberCollaboratorConfig,
    assets: {
      svg: {
        frameCorner: LilyFrameCornerSvg,
        frameLineAccent: LilyFrameLineAccentSvg,
        petalMark: LilyPetalMarkSvg
      }
    },
    layers: ORGANIC_LILY_FRAME_PRESET.defaultLayers,
    animations: { pauseClass: "celestial-lily-animations-paused" },
    Card: LilyCyberProfileHeaderCard,
    Frame: OrganicLilyFrameRenderer,
    Preview: OrganicLilyFrameThumbnail
  },
  {
    id: "spirit-blossom",
    kind: "full",
    metadata: {
      name: "Spirit Blossom",
      description: sayuriLlyCollaboratorConfig.description,
      emoji: EFFECT_LAB_CATEGORIES["spirit-blossom"].emoji,
      accent: EFFECT_LAB_CATEGORIES["spirit-blossom"].accent
    },
    config: sayuriLlyCollaboratorConfig,
    assets: {
      svg: {
        frameCorner: FloralFrameCornerSvg,
        frameLineAccent: FloralFrameLineAccentSvg,
        petalMark: SakuraPetalMarkSvg
      }
    },
    layers: SPIRIT_BLOSSOM_FRAME_PRESET.defaultLayers,
    animations: { pauseClass: "sb-collaborator-animations-paused" },
    Card: SayuriLlyProfileHeaderCard,
    Frame: SpiritBlossomFrameRenderer,
    Preview: SpiritBlossomFrameThumbnail
  },
  {
    id: "abyssal-tide",
    kind: "full",
    metadata: {
      name: "Abyssal Tide",
      description: abyssalTideCollaboratorConfig.description,
      emoji: EFFECT_LAB_CATEGORIES["abyssal-tide"].emoji,
      accent: EFFECT_LAB_CATEGORIES["abyssal-tide"].accent
    },
    config: abyssalTideCollaboratorConfig,
    assets: {
      svg: {
        frameCorner: AbyssFrameCornerSvg,
        frameAccent: AbyssFrameAccentSvg
      }
    },
    layers: ABYSSAL_TIDE_PRESET.defaultLayers,
    animations: { pauseClass: "atc-collaborator-animations-paused" },
    Card: AbyssalTideProfileHeaderCard,
    Frame: AbyssalTideRenderer,
    Preview: AbyssalTideThumbnail
  }
];

const BADGE_MANIFESTS: ThemeManifest[] = BADGE_THEMES.map((entry) => ({
  id: entry.id,
  kind: "badge" as ThemeKind,
  metadata: {
    name: entry.preset.name,
    description: entry.preset.description,
    emoji: "🏅",
    accent: BORDER_ACCENT
  },
  layers: entry.preset.defaultLayers,
  Frame: entry.Frame as ThemeManifest["Frame"],
  Preview: badgePreview(entry.variant)
}));

export const THEMES: Record<ThemeId, ThemeManifest> = Object.fromEntries(
  [...FULL_THEMES, ...BADGE_MANIFESTS].map((theme) => [theme.id, theme])
);

export function getTheme(id: ThemeId | null | undefined): ThemeManifest | null {
  if (!id) {
    return null;
  }

  return THEMES[id] ?? null;
}

export function listThemes(kind?: ThemeKind): ThemeManifest[] {
  const all = [...FULL_THEMES, ...BADGE_MANIFESTS];
  return kind ? all.filter((theme) => theme.kind === kind) : all;
}

export type { ThemeFrameProps };
