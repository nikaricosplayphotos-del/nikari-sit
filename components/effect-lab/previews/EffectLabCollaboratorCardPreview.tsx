"use client";

import { memo, type ComponentType } from "react";
import type { EffectLabMockCollaborator } from "@/lib/effect-lab/mockData";
import type { EffectLabPresetInstance, EffectLabThemeTokens } from "@/lib/effect-lab/types";
import type { CollaboratorProfileHeaderProps } from "@/collaborator/shared/types";
import type { ThemeId } from "@/lib/themes/types";
import { resolveThemeCard } from "@/lib/themes/cardRegistry";
import { PublishedThemeRoot } from "../PublishedThemeRoot";

const RENDERER_TO_THEME_ID: Record<string, ThemeId> = {
  "organic-lily-frame": "celestial-lily",
  "spirit-blossom-frame": "spirit-blossom",
  "abyssal-tide": "abyssal-tide"
};

type EffectLabCollaboratorCardPreviewProps = {
  preset: EffectLabPresetInstance;
  collaborator: EffectLabMockCollaborator;
  layout?: "card" | "full";
};

type StableCardPreviewProps = {
  ProfileCard: ComponentType<CollaboratorProfileHeaderProps>;
  cosplayer: string;
  profile: CollaboratorProfileHeaderProps["profile"];
};

const StableCardPreview = memo(function StableCardPreview({
  ProfileCard,
  cosplayer,
  profile
}: StableCardPreviewProps) {
  return <ProfileCard cosplayer={cosplayer} profile={profile} useExternalThemeRoot />;
});

export function EffectLabCollaboratorCardPreview({
  preset,
  collaborator,
  layout = "card"
}: EffectLabCollaboratorCardPreviewProps) {
  const themeId = RENDERER_TO_THEME_ID[preset.rendererId];
  const ProfileCard = themeId ? resolveThemeCard(themeId) : null;

  if (!ProfileCard || !themeId) {
    return (
      <div className={`el-collab-empty el-collab-empty--${layout}`}>
        <span className="el-collab-empty__icon" aria-hidden>
          🏅
        </span>
        <p className="el-collab-empty__title">Sem card de perfil</p>
        <p className="el-collab-empty__text">
          Este efeito é uma <strong>borda de colaborador</strong> (badge) — ele não possui um card
          de perfil próprio. Use o modo <strong>Showcase / Vitrine</strong> para validar a moldura.
        </p>
      </div>
    );
  }

  return (
    <div className={`el-real-card el-real-card--${layout}`}>
      <PublishedThemeRoot themeId={themeId} draftTheme={preset.theme as EffectLabThemeTokens}>
        <StableCardPreview
          ProfileCard={ProfileCard}
          cosplayer={collaborator.name}
          profile={{ display_name: collaborator.name, external_url: null }}
        />
      </PublishedThemeRoot>
    </div>
  );
}
