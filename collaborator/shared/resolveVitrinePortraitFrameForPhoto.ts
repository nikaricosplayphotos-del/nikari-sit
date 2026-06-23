import type { PhotoCardPortraitFrameSpec } from "@/components/gallery/PhotoCard";
import { cosplayerToSlug } from "@/lib/photos/cosplayer";
import type { Photo } from "@/lib/types";

/**
 * Moldura vitrine resolvida pelo TEMA atribuído ao colaborador.
 *
 * A borda da vitrine herda a cor/brilho do tema do cosplayer
 * (celestial-lily, spirit-blossom, abyssal-tide). Cosplayers sem tema
 * atribuído não recebem moldura.
 */
export function createVitrinePortraitFrameResolver(
  themeBySlug: Record<string, string | null>
): (photo: Photo) => PhotoCardPortraitFrameSpec | undefined {
  return function resolveVitrinePortraitFrame(photo) {
    const cosplayer = photo.cosplayer?.trim();
    if (!cosplayer) {
      return undefined;
    }

    const slug = cosplayerToSlug(cosplayer);
    const themeId = themeBySlug[slug];

    if (!themeId) {
      return undefined;
    }

    return { frame: "collaborator-inset", themeId };
  };
}
