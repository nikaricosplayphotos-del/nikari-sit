import { isPublicPhotoUrl, isUploadingPlaceholderUrl } from "@/lib/photos/constants";

export type PhotoUrlFields = {
  url: string | null;
  preview_url?: string | null;
  thumbnail_key?: string | null;
};

/** @deprecated Use PhotoUrlFields */
type PhotoUrls = PhotoUrlFields;

export function getPhotoFullUrl(photo: Pick<PhotoUrlFields, "url">) {
  if (!isPublicPhotoUrl(photo.url)) {
    return null;
  }

  return photo.url;
}

export function getPhotoThumbnailUrl(photo: PhotoUrlFields) {
  return getPhotoPreviewUrl(photo);
}

export function getPhotoPreviewUrl(photo: PhotoUrlFields) {
  if (photo.preview_url && !isUploadingPlaceholderUrl(photo.preview_url)) {
    return photo.preview_url;
  }

  return getPhotoFullUrl(photo) ?? "";
}

export function hasPreGeneratedPreview(photo: PhotoUrlFields) {
  return Boolean(photo.preview_url && !isUploadingPlaceholderUrl(photo.preview_url));
}

export function hasDedicatedThumbnail(photo: PhotoUrlFields) {
  return Boolean(photo.thumbnail_key?.includes("/thumbnails/"));
}

/** @deprecated Use getPhotoFullUrl or getPhotoPreviewUrl explicitly. */
export function getPhotoViewerUrl(photo: PhotoUrls, preferFullResolution = false) {
  if (preferFullResolution) {
    const fullUrl = getPhotoFullUrl(photo);

    if (fullUrl) {
      return fullUrl;
    }
  }

  return getPhotoPreviewUrl(photo);
}
