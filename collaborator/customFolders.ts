/** Pastas customizadas — espelha collaborator/registry.ts sem importar componentes React. */
export const CUSTOM_COLLABORATOR_FOLDER_IDS = ["abyssal_tide", "lily_cyber", "sayuri_lly"] as const;

export function listCustomCollaboratorFolderIds() {
  return [...CUSTOM_COLLABORATOR_FOLDER_IDS];
}

export function isCustomCollaboratorFolder(folderId: string) {
  return (CUSTOM_COLLABORATOR_FOLDER_IDS as readonly string[]).includes(folderId);
}
