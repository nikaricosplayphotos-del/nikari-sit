import { collaboratorSlugToFolderId } from "@/collaborator/shared/slugToFolderId";

/** Slug público do álbum Colaborador Sayuri (ex.: sayuri-lly). */
export function isSayuriLlyCosplayerSlug(slug: string) {
  return collaboratorSlugToFolderId(slug) === "sayuri_lly";
}
