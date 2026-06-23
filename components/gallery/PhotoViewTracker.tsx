"use client";

import { useEffect, useRef } from "react";

export function PhotoViewTracker({ photoId }: { photoId: string }) {
  const trackedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!photoId || trackedIdRef.current === photoId) {
      return;
    }

    trackedIdRef.current = photoId;

    void fetch(`/api/photos/${photoId}/view`, { method: "POST", credentials: "same-origin" }).catch(() => undefined);
  }, [photoId]);

  return null;
}
