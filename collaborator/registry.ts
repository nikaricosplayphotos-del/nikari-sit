import type { ComponentType } from "react";
import { cosplayerToSlug } from "@/lib/photos/cosplayer";
import { CUSTOM_COLLABORATOR_FOLDER_IDS } from "@/collaborator/customFolders";
import { DefaultProfileHeaderCard } from "@/collaborator/cosplayers/_default";
import { AbyssalTideProfileHeaderCard } from "@/collaborator/cosplayers/abyssal_tide";
import { LilyCyberProfileHeaderCard } from "@/collaborator/cosplayers/lily_cyber";
import { SayuriLlyProfileHeaderCard } from "@/collaborator/cosplayers/sayuri_lly";
import { collaboratorSlugToFolderId } from "@/collaborator/shared/slugToFolderId";
import type { CollaboratorProfileHeaderProps } from "@/collaborator/shared/types";

/** Pastas customizadas em collaborator/cosplayers/ — sobrescrevem o template _default. */
const CUSTOM_COLLABORATOR_HEADERS: Record<(typeof CUSTOM_COLLABORATOR_FOLDER_IDS)[number], ComponentType<CollaboratorProfileHeaderProps>> = {
  abyssal_tide: AbyssalTideProfileHeaderCard,
  lily_cyber: LilyCyberProfileHeaderCard,
  sayuri_lly: SayuriLlyProfileHeaderCard
};

export function resolveCollaboratorProfileHeaderCard(slug: string) {
  const folderId = collaboratorSlugToFolderId(cosplayerToSlug(slug));
  return CUSTOM_COLLABORATOR_HEADERS[folderId as keyof typeof CUSTOM_COLLABORATOR_HEADERS] ?? DefaultProfileHeaderCard;
}

export { listCustomCollaboratorFolderIds, isCustomCollaboratorFolder } from "@/collaborator/customFolders";
