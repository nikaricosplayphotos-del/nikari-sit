export function formatFileSize(bytes: number | null | undefined) {
  if (!bytes || bytes <= 0) {
    return "—";
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatResolution(width: number | null | undefined, height: number | null | undefined) {
  if (!width || !height) {
    return "—";
  }

  return `${width.toLocaleString("pt-BR")} × ${height.toLocaleString("pt-BR")} px`;
}
