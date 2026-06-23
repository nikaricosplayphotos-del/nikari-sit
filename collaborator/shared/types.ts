import type { CosplayerProfile } from "@/lib/types";
import type { EffectLabThemeTokens } from "@/lib/effect-lab/types";
import type { CollaboratorUnifiedUserIdentity } from "@/collaborator/shared/unifiedIdentity";

export type CollaboratorProfileHeaderProps = {
  cosplayer: string;
  profile?: Pick<CosplayerProfile, "display_name" | "external_url"> | null;
  /** Effect Lab sandbox — aplica tokens locais sem buscar config publicada. */
  draftTheme?: EffectLabThemeTokens | null;
  /** Effect Lab — tema aplicado por wrapper externo (evita re-render do card). */
  useExternalThemeRoot?: boolean;
  /**
   * Whether an account is officially linked to this cosplayer profile. When a
   * boolean is provided the linked-profile indicator is rendered (linked /
   * unlinked). When omitted (e.g. previews) the indicator is hidden.
   */
  linked?: boolean;
  userIdentity?: CollaboratorUnifiedUserIdentity | null;
};

export type CollaboratorProfileFeature = {
  icon: string;
  label: string;
};

export type CollaboratorCosplayerConfig = {
  /** Identificador da pasta em collaborator/cosplayers/ */
  id: string;
  /** Slug público na URL (/cosplayer/[slug]) */
  slug: string;
  eyebrow: string;
  description: string;
  verifiedBadgeLabel: string;
  memberSealLabel: string;
  /** Subtítulo opcional exibido abaixo do selo (ex.: "Part of the creative team"). */
  memberSealSubLabel?: string;
  features: readonly CollaboratorProfileFeature[];
};
