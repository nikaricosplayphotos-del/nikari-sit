import type { Photo } from "@/lib/types";

export function sortPhotosByAlbumOrder(photos: Photo[]) {
  return [...photos].sort((left, right) => {
    const leftOrder = left.album_order;
    const rightOrder = right.album_order;

    if (leftOrder !== null && rightOrder !== null && leftOrder !== rightOrder) {
      return leftOrder - rightOrder;
    }

    if (leftOrder !== null && rightOrder === null) {
      return -1;
    }

    if (leftOrder === null && rightOrder !== null) {
      return 1;
    }

    return new Date(right.created_at).getTime() - new Date(left.created_at).getTime();
  });
}

export function buildAlbumOrderValues(photoIds: string[]) {
  return photoIds.map((id, index) => ({
    id,
    album_order: (index + 1) * 10
  }));
}

export function reorderPhotosByIds(photos: Photo[], orderedIds: string[]) {
  const orderMap = new Map(buildAlbumOrderValues(orderedIds).map((item) => [item.id, item.album_order]));
  const photoMap = new Map(photos.map((photo) => [photo.id, photo]));
  const reorderableIds = new Set(orderedIds);

  const reordered = orderedIds
    .map((id) => photoMap.get(id))
    .filter((photo): photo is Photo => Boolean(photo))
    .map((photo) => ({ ...photo, album_order: orderMap.get(photo.id) ?? photo.album_order }));

  const others = photos.filter((photo) => !reorderableIds.has(photo.id));

  return [...reordered, ...others];
}
