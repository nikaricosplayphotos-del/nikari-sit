import { unstable_cache } from "next/cache";
import { ADMIN_METRICS_CACHE_TAG } from "@/lib/cache/constants";
import { getB2StorageUsage } from "@/lib/b2/storage";
import { countCatalogCompletePhotos } from "@/services/photos/adminCounts";

export const getCachedCatalogCompleteCount = unstable_cache(
  () => countCatalogCompletePhotos(),
  ["admin-catalog-complete-count"],
  { revalidate: 120, tags: [ADMIN_METRICS_CACHE_TAG] }
);

export const getCachedB2StorageUsage = unstable_cache(
  () => getB2StorageUsage(),
  ["admin-b2-storage-usage"],
  { revalidate: 300, tags: [ADMIN_METRICS_CACHE_TAG] }
);
