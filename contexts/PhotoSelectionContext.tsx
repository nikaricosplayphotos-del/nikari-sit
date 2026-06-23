"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { formatFileSize } from "@/lib/photos/formatImageInfo";
import { MAX_PUBLIC_SELECTION, PUBLIC_SELECTION_LIMIT_MESSAGE } from "@/lib/photos/selection";
import type { PhotoSelectionItem } from "@/lib/types";

type PhotoSelectionActions = {
  toggle: (photo: PhotoSelectionItem) => boolean;
  add: (photo: PhotoSelectionItem) => boolean;
  remove: (photoId: string) => void;
  clear: () => void;
  toggleSelectionMode: () => void;
};

type PhotoSelectionContextValue = PhotoSelectionActions & {
  selectedPhotos: PhotoSelectionItem[];
  selectedIds: Set<string>;
  selectionCount: number;
  estimatedBytes: number;
  estimatedSizeLabel: string;
  canSelectMore: boolean;
  limitMessage: string;
  isSelected: (photoId: string) => boolean;
  selectionNotice: string | null;
  clearSelectionNotice: () => void;
  selectionMode: boolean;
  enableSelectionMode: () => void;
  disableSelectionMode: () => void;
  toggleSelectionMode: () => void;
};

type PhotoSelectionStore = {
  subscribePhoto: (photoId: string, listener: () => void) => () => void;
  getPhotoSelected: (photoId: string) => boolean;
  subscribeSelectionMode: (listener: () => void) => () => void;
  getSelectionMode: () => boolean;
  subscribeSelectionCount: (listener: () => void) => () => void;
  getSelectionCount: () => number;
};

export const PhotoSelectionContext = createContext<PhotoSelectionContextValue | null>(null);
const PhotoSelectionActionsContext = createContext<PhotoSelectionActions | null>(null);
export const PhotoSelectionStoreContext = createContext<PhotoSelectionStore | null>(null);

function toSelectionItem(photo: PhotoSelectionItem): PhotoSelectionItem {
  return {
    id: photo.id,
    title: photo.title,
    url: photo.url,
    preview_url: photo.preview_url,
    file_size_bytes: photo.file_size_bytes,
    width: photo.width,
    height: photo.height,
    cosplayer: photo.cosplayer,
    tags: photo.tags
  };
}

function notifyChangedPhotos(
  previous: Map<string, PhotoSelectionItem>,
  next: Map<string, PhotoSelectionItem>,
  photoListeners: Map<string, Set<() => void>>
) {
  const touched = new Set<string>([...previous.keys(), ...next.keys()]);

  for (const photoId of touched) {
    if (previous.has(photoId) === next.has(photoId)) {
      continue;
    }

    photoListeners.get(photoId)?.forEach((listener) => listener());
  }
}

type PhotoSelectionNotification = {
  previous: Map<string, PhotoSelectionItem>;
  next: Map<string, PhotoSelectionItem>;
};

export function PhotoSelectionProvider({ children }: { children: ReactNode }) {
  const [selectedMap, setSelectedMap] = useState<Map<string, PhotoSelectionItem>>(() => new Map());
  const [selectionNotice, setSelectionNotice] = useState<string | null>(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const selectionModeRef = useRef(selectionMode);
  const selectionModeListenersRef = useRef<Set<() => void>>(new Set());
  const selectionCountListenersRef = useRef<Set<() => void>>(new Set());
  const selectedMapRef = useRef(selectedMap);
  const photoListenersRef = useRef<Map<string, Set<() => void>>>(new Map());
  const pendingNotificationsRef = useRef<PhotoSelectionNotification[]>([]);

  selectedMapRef.current = selectedMap;
  selectionModeRef.current = selectionMode;

  useEffect(() => {
    selectionModeListenersRef.current.forEach((listener) => listener());
  }, [selectionMode]);

  const subscribeSelectionMode = useCallback((listener: () => void) => {
    const listeners = selectionModeListenersRef.current;
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const getSelectionMode = useCallback(() => selectionModeRef.current, []);

  const subscribeSelectionCount = useCallback((listener: () => void) => {
    const listeners = selectionCountListenersRef.current;
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  const getSelectionCount = useCallback(() => selectedMapRef.current.size, []);

  const queueNotifyChangedPhotos = useCallback(
    (previous: Map<string, PhotoSelectionItem>, next: Map<string, PhotoSelectionItem>) => {
      pendingNotificationsRef.current.push({ previous, next });
    },
    []
  );

  useLayoutEffect(() => {
    const pending = pendingNotificationsRef.current;
    if (!pending.length) {
      return;
    }

    pendingNotificationsRef.current = [];

    let selectionCountChanged = false;

    for (const { previous, next } of pending) {
      notifyChangedPhotos(previous, next, photoListenersRef.current);

      if (previous.size !== next.size) {
        selectionCountChanged = true;
      }
    }

    if (selectionCountChanged) {
      selectionCountListenersRef.current.forEach((listener) => listener());
    }
  });

  const subscribePhoto = useCallback((photoId: string, listener: () => void) => {
    const listeners = photoListenersRef.current;
    const current = listeners.get(photoId) ?? new Set<() => void>();
    current.add(listener);
    listeners.set(photoId, current);

    return () => {
      current.delete(listener);
      if (current.size === 0) {
        listeners.delete(photoId);
      }
    };
  }, []);

  const getPhotoSelected = useCallback((photoId: string) => selectedMapRef.current.has(photoId), []);

  const remove = useCallback((photoId: string) => {
    setSelectedMap((current) => {
      if (!current.has(photoId)) {
        return current;
      }

      const next = new Map(current);
      next.delete(photoId);
      queueNotifyChangedPhotos(current, next);
      return next;
    });
  }, [queueNotifyChangedPhotos]);

  const add = useCallback((photo: PhotoSelectionItem) => {
    let added = false;
    let limitReached = false;

    setSelectedMap((current) => {
      if (current.has(photo.id)) {
        return current;
      }

      if (current.size >= MAX_PUBLIC_SELECTION) {
        limitReached = true;
        return current;
      }

      added = true;
      const next = new Map(current);
      next.set(photo.id, toSelectionItem(photo));
      queueNotifyChangedPhotos(current, next);
      return next;
    });

    if (limitReached) {
      setSelectionNotice(PUBLIC_SELECTION_LIMIT_MESSAGE);
    }

    return added;
  }, [queueNotifyChangedPhotos]);

  const toggle = useCallback(
    (photo: PhotoSelectionItem) => {
      if (selectedMapRef.current.has(photo.id)) {
        remove(photo.id);
        return true;
      }

      return add(photo);
    },
    [add, remove]
  );

  const clear = useCallback(() => {
    setSelectedMap((current) => {
      if (current.size === 0) {
        return current;
      }

      const next = new Map<string, PhotoSelectionItem>();
      queueNotifyChangedPhotos(current, next);
      return next;
    });
  }, [queueNotifyChangedPhotos]);

  const clearSelectionNotice = useCallback(() => {
    setSelectionNotice(null);
  }, []);

  const enableSelectionMode = useCallback(() => {
    setSelectionMode(true);
  }, []);

  const disableSelectionMode = useCallback(() => {
    setSelectionMode(false);
    clear();
  }, [clear]);

  const toggleSelectionMode = useCallback(() => {
    const wasEnabled = selectionModeRef.current;
    setSelectionMode((current) => !current);

    if (wasEnabled) {
      clear();
    }
  }, [clear]);

  const selectedPhotos = useMemo(() => Array.from(selectedMap.values()), [selectedMap]);
  const selectedIds = useMemo(() => new Set(selectedMap.keys()), [selectedMap]);
  const selectionCount = selectedPhotos.length;
  const estimatedBytes = useMemo(
    () => selectedPhotos.reduce((total, photo) => total + (photo.file_size_bytes ?? 0), 0),
    [selectedPhotos]
  );

  const isSelected = useCallback((photoId: string) => selectedMap.has(photoId), [selectedMap]);

  useEffect(() => {
    if (!selectionNotice) {
      return;
    }

    const timeout = window.setTimeout(() => setSelectionNotice(null), 4000);
    return () => window.clearTimeout(timeout);
  }, [selectionNotice]);

  const actions = useMemo<PhotoSelectionActions>(
    () => ({
      toggle,
      add,
      remove,
      clear,
      toggleSelectionMode
    }),
    [add, clear, remove, toggle, toggleSelectionMode]
  );

  const value = useMemo<PhotoSelectionContextValue>(
    () => ({
      ...actions,
      selectedPhotos,
      selectedIds,
      selectionCount,
      estimatedBytes,
      estimatedSizeLabel: formatFileSize(estimatedBytes),
      canSelectMore: selectionCount < MAX_PUBLIC_SELECTION,
      limitMessage: PUBLIC_SELECTION_LIMIT_MESSAGE,
      isSelected,
      selectionNotice,
      clearSelectionNotice,
      selectionMode,
      enableSelectionMode,
      disableSelectionMode,
      toggleSelectionMode
    }),
    [
      actions,
      clearSelectionNotice,
      disableSelectionMode,
      enableSelectionMode,
      estimatedBytes,
      isSelected,
      selectedIds,
      selectedPhotos,
      selectionCount,
      selectionMode,
      selectionNotice,
      toggleSelectionMode
    ]
  );

  const store = useMemo<PhotoSelectionStore>(
    () => ({
      subscribePhoto,
      getPhotoSelected,
      subscribeSelectionMode,
      getSelectionMode,
      subscribeSelectionCount,
      getSelectionCount
    }),
    [
      getPhotoSelected,
      getSelectionCount,
      getSelectionMode,
      subscribePhoto,
      subscribeSelectionCount,
      subscribeSelectionMode
    ]
  );

  return (
    <PhotoSelectionStoreContext.Provider value={store}>
      <PhotoSelectionActionsContext.Provider value={actions}>
        <PhotoSelectionContext.Provider value={value}>{children}</PhotoSelectionContext.Provider>
      </PhotoSelectionActionsContext.Provider>
    </PhotoSelectionStoreContext.Provider>
  );
}

export function usePhotoSelection() {
  const context = useContext(PhotoSelectionContext);

  if (!context) {
    throw new Error("usePhotoSelection must be used within PhotoSelectionProvider.");
  }

  return context;
}

/** Re-render only when this photo's selection state changes. */
export function usePhotoIsSelected(photoId: string) {
  const store = useContext(PhotoSelectionStoreContext);

  if (!store) {
    throw new Error("usePhotoIsSelected must be used within PhotoSelectionProvider.");
  }

  return useSyncExternalStore(
    (listener) => store.subscribePhoto(photoId, listener),
    () => store.getPhotoSelected(photoId),
    () => false
  );
}

/** Re-render only when selection mode toggles (toolbar/grid shell). */
export function usePhotoSelectionMode() {
  const store = useContext(PhotoSelectionStoreContext);

  if (!store) {
    throw new Error("usePhotoSelectionMode must be used within PhotoSelectionProvider.");
  }

  return useSyncExternalStore(store.subscribeSelectionMode, store.getSelectionMode, () => false);
}

/** Re-render only when the number of selected photos changes. */
export function usePhotoSelectionCount() {
  const store = useContext(PhotoSelectionStoreContext);

  if (!store) {
    throw new Error("usePhotoSelectionCount must be used within PhotoSelectionProvider.");
  }

  return useSyncExternalStore(store.subscribeSelectionCount, store.getSelectionCount, () => 0);
}

/** Stable selection actions for grid cards (avoids full-context subscriptions). */
export function usePhotoSelectionActions() {
  const actions = useContext(PhotoSelectionActionsContext);

  if (!actions) {
    throw new Error("usePhotoSelectionActions must be used within PhotoSelectionProvider.");
  }

  return actions;
}
