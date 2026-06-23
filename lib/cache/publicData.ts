import { unstable_cache } from "next/cache";
import { PUBLIC_GALLERY_CACHE_TAG, PUBLIC_SITE_ISR_SECONDS } from "@/lib/cache/constants";
import { getEvents } from "@/services/eventService";
import { countPhotos, getTagStats, getVitrinePhotos } from "@/services/photoService";
import { VITRINE_MAX_PHOTOS } from "@/lib/photos/vitrine";

export const getCachedVitrinePhotos = unstable_cache(
  async () => getVitrinePhotos({ limit: VITRINE_MAX_PHOTOS }),
  ["public-vitrine-photos"],
  { revalidate: PUBLIC_SITE_ISR_SECONDS, tags: [PUBLIC_GALLERY_CACHE_TAG] }
);

export const getCachedEvents = unstable_cache(
  async () => getEvents(),
  ["public-events"],
  { revalidate: PUBLIC_SITE_ISR_SECONDS, tags: [PUBLIC_GALLERY_CACHE_TAG] }
);

export const getCachedPhotoCount = unstable_cache(
  async () => countPhotos(),
  ["public-photo-count"],
  { revalidate: PUBLIC_SITE_ISR_SECONDS, tags: [PUBLIC_GALLERY_CACHE_TAG] }
);

export const getCachedTagStats = unstable_cache(
  async () => getTagStats(),
  ["public-tag-stats"],
  { revalidate: PUBLIC_SITE_ISR_SECONDS, tags: [PUBLIC_GALLERY_CACHE_TAG] }
);
