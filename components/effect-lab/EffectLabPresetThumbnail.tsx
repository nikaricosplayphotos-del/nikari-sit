import type { EffectLabCategory, EffectLabRendererId } from "@/lib/effect-lab/types";
import { getEffectLabCategoryMeta } from "@/lib/effect-lab/categories";
import { OrganicLilyFrameThumbnail } from "./effects/organic-lily-frame/OrganicLilyFrameThumbnail";
import { SpiritBlossomFrameThumbnail } from "./effects/spirit-blossom-frame/SpiritBlossomFrameThumbnail";
import { AbyssalTideThumbnail } from "./effects/abyssal-tide/AbyssalTideThumbnail";
import { CollaboratorLegendThumbnail } from "./effects/collaborator-legend/CollaboratorLegendThumbnail";

type EffectLabPresetThumbnailProps = {
  rendererId: EffectLabRendererId;
  category: EffectLabCategory;
};

export function EffectLabPresetThumbnail({ rendererId, category }: EffectLabPresetThumbnailProps) {
  if (rendererId === "organic-lily-frame") {
    return <OrganicLilyFrameThumbnail />;
  }

  if (rendererId === "spirit-blossom-frame") {
    return <SpiritBlossomFrameThumbnail />;
  }

  if (rendererId === "abyssal-tide") {
    return <AbyssalTideThumbnail />;
  }

  if (rendererId === "collaborator-legend") {
    return <CollaboratorLegendThumbnail />;
  }

  const categoryMeta = getEffectLabCategoryMeta(category);

  return (
    <div
      className="flex h-full min-h-[7rem] items-center justify-center rounded-xl border border-foreground/8"
      style={{ background: `linear-gradient(145deg, ${categoryMeta.accent}22, transparent 70%)` }}
      aria-hidden
    >
      <span className="text-2xl opacity-70">{categoryMeta.emoji}</span>
    </div>
  );
}
