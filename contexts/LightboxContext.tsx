"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type ReactNode
} from "react";
import type { Photo } from "@/lib/types";

type LightboxSnapshot = {
  isOpen: boolean;
  isDragging: boolean;
  photos: Photo[];
  currentIndex: number;
  currentPhoto: Photo | null;
};

type CloseOptions = {
  skipHistoryBack?: boolean;
};

type LightboxActions = {
  open: (photos: Photo[], index: number) => void;
  close: (options?: CloseOptions) => void;
  goNext: () => void;
  goPrevious: () => void;
  goToIndex: (index: number) => void;
  setLightboxDragging: (dragging: boolean) => void;
};

type LightboxContextValue = LightboxSnapshot & LightboxActions;

type LightboxStore = {
  subscribe: (listener: () => void) => () => void;
  subscribeInteractive: (listener: () => void) => () => void;
  getSnapshot: () => LightboxSnapshot;
  getInteractive: () => boolean;
};

/** Used by PublicGalleryBoundary to detect an existing provider. */
export const LightboxContext = createContext<LightboxStore | null>(null);

const LightboxActionsContext = createContext<LightboxActions | null>(null);

function buildSnapshot(
  isOpen: boolean,
  isDragging: boolean,
  photos: Photo[],
  currentIndex: number
): LightboxSnapshot {
  return {
    isOpen,
    isDragging,
    photos,
    currentIndex,
    currentPhoto: photos[currentIndex] ?? null
  };
}

const EMPTY_SNAPSHOT = buildSnapshot(false, false, [], 0);

const noopUnsubscribe = () => {};
const noopSubscribe = () => noopUnsubscribe;
const getInteractiveClosed = () => false;

export function LightboxProvider({ children }: { children: ReactNode }) {
  const snapshotRef = useRef<LightboxSnapshot>(EMPTY_SNAPSHOT);
  const listenersRef = useRef<Set<() => void>>(new Set());
  const interactiveListenersRef = useRef<Set<() => void>>(new Set());
  const historyActiveRef = useRef(false);
  const suppressHistoryBackRef = useRef(false);

  const emit = useCallback((next: LightboxSnapshot) => {
    const previous = snapshotRef.current;
    snapshotRef.current = next;

    if (
      previous.isOpen !== next.isOpen ||
      previous.isDragging !== next.isDragging ||
      previous.currentIndex !== next.currentIndex ||
      previous.photos !== next.photos
    ) {
      listenersRef.current.forEach((listener) => listener());
    }

    if (previous.isOpen !== next.isOpen || previous.isDragging !== next.isDragging) {
      interactiveListenersRef.current.forEach((listener) => listener());
    }
  }, []);

  useEffect(() => {
    function handlePopState() {
      if (!historyActiveRef.current) {
        return;
      }

      historyActiveRef.current = false;

      if (snapshotRef.current.isOpen) {
        suppressHistoryBackRef.current = true;
        emit(buildSnapshot(false, false, snapshotRef.current.photos, snapshotRef.current.currentIndex));
      }
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [emit]);

  const open = useCallback(
    (nextPhotos: Photo[], index: number) => {
      if (!nextPhotos.length) {
        return;
      }

      const safeIndex = Math.min(Math.max(index, 0), nextPhotos.length - 1);

      if (!snapshotRef.current.isOpen && typeof window !== "undefined") {
        window.history.pushState({ nikariLightbox: true }, "");
        historyActiveRef.current = true;
      }

      emit(buildSnapshot(true, false, nextPhotos, safeIndex));
    },
    [emit]
  );

  const close = useCallback((options?: CloseOptions) => {
    if (!snapshotRef.current.isOpen) {
      return;
    }

    emit(buildSnapshot(false, false, snapshotRef.current.photos, snapshotRef.current.currentIndex));

    if (typeof window === "undefined" || !historyActiveRef.current) {
      return;
    }

    if (options?.skipHistoryBack) {
      historyActiveRef.current = false;
      suppressHistoryBackRef.current = false;
      return;
    }

    historyActiveRef.current = false;

    if (suppressHistoryBackRef.current) {
      suppressHistoryBackRef.current = false;
      return;
    }

    window.history.back();
  }, [emit]);

  const setLightboxDragging = useCallback(
    (dragging: boolean) => {
      const current = snapshotRef.current;
      if (current.isDragging === dragging) {
        return;
      }

      emit(buildSnapshot(current.isOpen, dragging, current.photos, current.currentIndex));
    },
    [emit]
  );

  const goToIndex = useCallback(
    (index: number) => {
      const current = snapshotRef.current;
      if (!current.photos.length) {
        return;
      }

      const safeIndex = Math.min(Math.max(index, 0), current.photos.length - 1);
      emit(buildSnapshot(current.isOpen, current.isDragging, current.photos, safeIndex));
    },
    [emit]
  );

  const goNext = useCallback(() => {
    const current = snapshotRef.current;
    if (!current.photos.length) {
      return;
    }

    emit(
      buildSnapshot(
        current.isOpen,
        current.isDragging,
        current.photos,
        (current.currentIndex + 1) % current.photos.length
      )
    );
  }, [emit]);

  const goPrevious = useCallback(() => {
    const current = snapshotRef.current;
    if (!current.photos.length) {
      return;
    }

    emit(
      buildSnapshot(
        current.isOpen,
        current.isDragging,
        current.photos,
        (current.currentIndex - 1 + current.photos.length) % current.photos.length
      )
    );
  }, [emit]);

  const actions = useMemo<LightboxActions>(
    () => ({
      open,
      close,
      goNext,
      goPrevious,
      goToIndex,
      setLightboxDragging
    }),
    [close, goNext, goPrevious, goToIndex, open, setLightboxDragging]
  );

  const store = useMemo<LightboxStore>(
    () => ({
      subscribe: (listener) => {
        listenersRef.current.add(listener);
        return () => listenersRef.current.delete(listener);
      },
      subscribeInteractive: (listener) => {
        interactiveListenersRef.current.add(listener);
        return () => interactiveListenersRef.current.delete(listener);
      },
      getSnapshot: () => snapshotRef.current,
      getInteractive: () => snapshotRef.current.isOpen || snapshotRef.current.isDragging
    }),
    []
  );

  return (
    <LightboxContext.Provider value={store}>
      <LightboxActionsContext.Provider value={actions}>{children}</LightboxActionsContext.Provider>
    </LightboxContext.Provider>
  );
}

export function useLightbox() {
  const actions = useLightboxActions();
  const store = useContext(LightboxContext);

  if (!store) {
    throw new Error("useLightbox must be used within LightboxProvider.");
  }

  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, () => EMPTY_SNAPSHOT);

  return useMemo<LightboxContextValue>(
    () => ({
      ...snapshot,
      ...actions
    }),
    [actions, snapshot]
  );
}

/** Stable `open` for grid cards — no re-render when lightbox navigates. */
export function useLightboxOpen() {
  return useLightboxActions().open;
}

/** Open/drag only — for pausing ambient Colaborador effects. */
export function useLightboxInteractive() {
  const store = useContext(LightboxContext);

  return useSyncExternalStore(
    store?.subscribeInteractive ?? noopSubscribe,
    store?.getInteractive ?? getInteractiveClosed,
    getInteractiveClosed
  );
}

export function useLightboxActions() {
  const actions = useContext(LightboxActionsContext);

  if (!actions) {
    throw new Error("useLightboxActions must be used within LightboxProvider.");
  }

  return actions;
}

/** @deprecated Prefer `useLightboxInteractive()` or `useLightboxOpen()`. */
export function useOptionalLightbox() {
  const store = useContext(LightboxContext);
  const actions = useContext(LightboxActionsContext);

  if (!store || !actions) {
    return null;
  }

  return {
    ...store.getSnapshot(),
    ...actions
  };
}
