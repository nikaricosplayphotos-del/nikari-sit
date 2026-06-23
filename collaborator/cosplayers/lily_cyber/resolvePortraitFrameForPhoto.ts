import type { PhotoCardPortraitFrame } from "@/components/gallery/PhotoCard";
import { cosplayerToSlug } from "@/lib/photos/cosplayer";
import type { Photo } from "@/lib/types";
import { isLilyCyberCosplayerSlug } from "./isLilyCyberCosplayerSlug";

/** Moldura Celestial Lily — vitrine home, só retratos da Lily Cyber. */
export function resolveCelestialLilyPortraitFrameForPhoto(
  photo: Photo
): PhotoCardPortraitFrame | undefined {
  const cosplayer = photo.cosplayer?.trim();
  if (!cosplayer) {
    return undefined;
  }

  return isLilyCyberCosplayerSlug(cosplayerToSlug(cosplayer)) ? "celestial-lily" : undefined;
}
