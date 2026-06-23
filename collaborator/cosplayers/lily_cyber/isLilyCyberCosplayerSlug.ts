import { collaboratorSlugToFolderId } from "@/collaborator/shared/slugToFolderId";

/** Slug público do álbum Colaborador Celestial Lily (ex.: lily-cyber). */
export function isLilyCyberCosplayerSlug(slug: string) {
  return collaboratorSlugToFolderId(slug) === "lily_cyber";
}
