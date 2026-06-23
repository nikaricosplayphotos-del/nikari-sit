export const ALBUM_PAGE_SIZE = 40;

export function getAlbumPageCount(photoCount: number, pageSize = ALBUM_PAGE_SIZE) {
  return Math.max(1, Math.ceil(photoCount / pageSize));
}

export function getAlbumPageSlice<T>(items: T[], page: number, pageSize = ALBUM_PAGE_SIZE) {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}
