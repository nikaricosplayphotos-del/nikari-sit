export function resolvePhotoDownloadFilename(title: string, url: string) {
  const fromUrl = url.split("/").pop()?.split("?")[0] ?? "";
  const extension = fromUrl.includes(".") ? (fromUrl.split(".").pop()?.toLowerCase() ?? "jpg") : "jpg";
  const safeTitle = title
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "");

  const baseName = safeTitle || "foto";

  return baseName.includes(".") ? baseName : `${baseName}.${extension}`;
}

export function getPhotoDownloadPath(photoId: string) {
  return `/api/photos/${photoId}/download`;
}
