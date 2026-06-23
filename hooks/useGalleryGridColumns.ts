"use client";

import { useSyncExternalStore } from "react";
import { GALLERY_GRID_COLUMN_COUNTS } from "@/lib/theme/layoutClasses";

const MOBILE_GALLERY_QUERY = "(max-width: 1023px)";

function subscribe(callback: () => void) {
  const mediaQuery = window.matchMedia(MOBILE_GALLERY_QUERY);
  mediaQuery.addEventListener("change", callback);

  return () => mediaQuery.removeEventListener("change", callback);
}

function getIsMobile() {
  return window.matchMedia(MOBILE_GALLERY_QUERY).matches;
}

function getServerIsMobile() {
  return true;
}

/** SSR uses the mobile column count so packing matches the grid on first paint. */
export function useGalleryGridColumns() {
  const isMobile = useSyncExternalStore(subscribe, getIsMobile, getServerIsMobile);

  return isMobile ? GALLERY_GRID_COLUMN_COUNTS[0] : GALLERY_GRID_COLUMN_COUNTS[1];
}
