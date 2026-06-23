import type { Photo } from "@/lib/types";

export function getRecentPhotos(photos: Photo[], limit = 8) {
  return photos.slice(0, limit);
}

export function getRecentGalleryPhotos(photos: Photo[], limit = 24) {
  return photos.slice(0, limit);
}

export function pickRandomPhotos<T>(items: T[], count: number): T[] {
  const pool = [...items];

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, count);
}
