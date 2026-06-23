/** Converte id de pasta (sayuri_lly) em nomes de export TS. */
export function folderIdToIdentifiers(folderId: string) {
  const parts = folderId.split("_").filter(Boolean);

  const camel = parts
    .map((part, index) => (index === 0 ? part : part.charAt(0).toUpperCase() + part.slice(1)))
    .join("");

  const pascal = parts.map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");

  return {
    configExport: `${camel}CollaboratorConfig`,
    componentExport: `${pascal}ProfileHeaderCard`
  };
}
