import type { Photo, PhotoSelectionItem } from "@/lib/types";

export function photoToSelectionItem(photo: Photo): PhotoSelectionItem {
  return {
    id: photo.id,
    title: photo.title,
    url: photo.url,
    preview_url: photo.preview_url,
    file_size_bytes: photo.file_size_bytes,
    width: photo.width,
    height: photo.height,
    cosplayer: photo.cosplayer,
    tags: photo.tags
  };
}
