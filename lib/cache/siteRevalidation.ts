import { revalidatePath, revalidateTag } from "next/cache";
import { ADMIN_METRICS_CACHE_TAG, PUBLIC_GALLERY_CACHE_TAG } from "@/lib/cache/constants";

export function revalidateAdminMetrics() {
  revalidateTag(ADMIN_METRICS_CACHE_TAG, "max");
  revalidatePath("/admin");
}

export function revalidatePublicGalleryCache() {
  revalidateTag(PUBLIC_GALLERY_CACHE_TAG, "max");
}

export function revalidateAlbumViews() {
  revalidatePath("/eventos");
  revalidatePath("/ensaios");
  revalidatePath("/admin");
  revalidatePath("/admin/eventos");
  revalidatePath("/admin/ensaios");
  revalidatePath("/admin/albuns");
  revalidatePath("/admin/vitrine");
  revalidatePath("/admin/uploads");
}

export function revalidatePhotoCatalogViews() {
  revalidatePath("/busca");
  revalidatePath("/admin/cosplayers");
  revalidatePath("/cosplayer", "layout");
  revalidatePath("/photo", "layout");
}

/** Invalida o site público e o dashboard após mudanças no acervo. */
export function revalidatePublicSiteViews() {
  revalidatePublicGalleryCache();
  revalidatePath("/");
  revalidateAlbumViews();
  revalidatePhotoCatalogViews();
  revalidateAdminMetrics();
}
