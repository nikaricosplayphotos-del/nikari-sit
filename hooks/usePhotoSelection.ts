"use client";

import { useCallback, useRef, useState } from "react";

type TogglePhotoSelectionOptions = {
  index?: number;
  shiftKey?: boolean;
  orderedIds?: string[];
};

export function usePhotoSelection() {
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<Set<string>>(() => new Set());
  const [selectionModeEnabled, setSelectionModeEnabled] = useState(false);
  const lastAnchorIndexRef = useRef<number | null>(null);

  const togglePhotoSelection = useCallback((photoId: string, options?: TogglePhotoSelectionOptions) => {
    const { index, shiftKey = false, orderedIds } = options ?? {};

    if (shiftKey && index !== undefined && orderedIds?.length) {
      const anchorIndex = lastAnchorIndexRef.current ?? index;

      setSelectedPhotoIds((current) => {
        const next = new Set(current);
        const start = Math.min(anchorIndex, index);
        const end = Math.max(anchorIndex, index);

        for (let i = start; i <= end; i += 1) {
          const id = orderedIds[i];

          if (id) {
            next.add(id);
          }
        }

        return next;
      });

      lastAnchorIndexRef.current = index;
      return;
    }

    setSelectedPhotoIds((current) => {
      const next = new Set(current);

      if (next.has(photoId)) {
        next.delete(photoId);
      } else {
        next.add(photoId);
      }

      return next;
    });

    if (index !== undefined) {
      lastAnchorIndexRef.current = index;
    }
  }, []);

  const handleSelectAll = useCallback((photoIds: string[]) => {
    setSelectedPhotoIds(new Set(photoIds));
    lastAnchorIndexRef.current = photoIds.length ? photoIds.length - 1 : null;
  }, []);

  const handleClearSelection = useCallback(() => {
    lastAnchorIndexRef.current = null;
    setSelectedPhotoIds(new Set());
  }, []);

  const resetSelection = useCallback(() => {
    lastAnchorIndexRef.current = null;
    setSelectedPhotoIds(new Set());
    setSelectionModeEnabled(false);
  }, []);

  const exitSelectionMode = useCallback(() => {
    lastAnchorIndexRef.current = null;
    setSelectedPhotoIds(new Set());
    setSelectionModeEnabled(false);
  }, []);

  const setSelectionMode = useCallback((enabled: boolean) => {
    if (!enabled) {
      exitSelectionMode();
      return;
    }

    setSelectionModeEnabled(true);
  }, [exitSelectionMode]);

  const toggleSelectionMode = useCallback(() => {
    setSelectionModeEnabled((current) => {
      if (current) {
        lastAnchorIndexRef.current = null;
        setSelectedPhotoIds(new Set());
      }

      return !current;
    });
  }, []);

  const deselectPhoto = useCallback((photoId: string) => {
    setSelectedPhotoIds((current) => {
      if (!current.has(photoId)) {
        return current;
      }

      const next = new Set(current);
      next.delete(photoId);
      return next;
    });
  }, []);

  return {
    selectedPhotoIds,
    selectionModeEnabled,
    bulkEditActive: selectionModeEnabled,
    togglePhotoSelection,
    deselectPhoto,
    handleSelectAll,
    handleClearSelection,
    resetSelection,
    exitSelectionMode,
    setSelectionMode,
    toggleSelectionMode
  };
}
