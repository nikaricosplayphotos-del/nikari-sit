"use client";

import { useSyncExternalStore } from "react";
import { getAdaptivePreviewSizes } from "@/lib/photos/adaptivePreview";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("resize", onStoreChange, { passive: true });
  return () => window.removeEventListener("resize", onStoreChange);
}

function getViewportWidth() {
  return window.innerWidth;
}

function getServerViewportWidth() {
  return 1024;
}

export function useAdaptivePreviewSizes(enabled = true) {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (!enabled) {
        return () => undefined;
      }

      return subscribe(onStoreChange);
    },
    () => (enabled ? getAdaptivePreviewSizes(getViewportWidth()) : ""),
    () => (enabled ? getAdaptivePreviewSizes(getServerViewportWidth()) : "")
  );
}
