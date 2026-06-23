import { cosplayerToSlug } from "@/lib/photos/cosplayer";

/** Converte slug público (sayuri-lly) em id de pasta (sayuri_lly). */
export function collaboratorSlugToFolderId(slug: string) {
  return cosplayerToSlug(slug).replace(/-/g, "_");
}
