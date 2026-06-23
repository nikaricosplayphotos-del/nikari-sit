"use client";

import { useSyncExternalStore } from "react";

const MOBILE_VIEWPORT_QUERY = "(max-width: 1023px)";

type MobileViewportStore = {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => boolean;
};

let mobileViewportStore: MobileViewportStore | null = null;

function getMobileViewportStore(): MobileViewportStore {
  if (mobileViewportStore) {
    return mobileViewportStore;
  }

  const listeners = new Set<() => void>();
  let mediaQuery: MediaQueryList | null = null;

  mobileViewportStore = {
    subscribe(listener) {
      listeners.add(listener);

      if (!mediaQuery && typeof window !== "undefined") {
        mediaQuery = window.matchMedia(MOBILE_VIEWPORT_QUERY);
        mediaQuery.addEventListener("change", () => {
          listeners.forEach((entry) => entry());
        });
      }

      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot() {
      if (typeof window === "undefined") {
        return false;
      }

      return window.matchMedia(MOBILE_VIEWPORT_QUERY).matches;
    }
  };

  return mobileViewportStore;
}

export function useMobileViewport() {
  const store = getMobileViewportStore();

  return useSyncExternalStore(store.subscribe, store.getSnapshot, () => false);
}
