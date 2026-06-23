"use client";

import { useEffect, useMemo, useState } from "react";
import type { EventType, Photo, PhotoSearchMode } from "@/lib/types";

type UsePhotosOptions = {
  eventId?: string;
  tags?: string[];
  query?: string;
  type?: EventType;
  mode?: PhotoSearchMode;
  cosplayer?: string;
  cosplayerSlug?: string;
  enabled?: boolean;
};

export function usePhotos(options: UsePhotosOptions = {}) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();

    if (options.eventId) params.set("eventId", options.eventId);
    if (options.query) params.set("q", options.query);
    if (options.mode) params.set("mode", options.mode);
    if (options.type) params.set("type", options.type);
    if (options.cosplayer) params.set("cosplayer", options.cosplayer);
    if (options.cosplayerSlug) params.set("cosplayerSlug", options.cosplayerSlug);
    if (options.tags?.length) params.set("tags", options.tags.join(","));

    return params.toString();
  }, [options.cosplayer, options.cosplayerSlug, options.eventId, options.mode, options.query, options.tags, options.type]);

  useEffect(() => {
    if (options.enabled === false) {
      setPhotos([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    let isMounted = true;

    async function loadPhotos() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/photos${queryString ? `?${queryString}` : ""}`);

        if (!response.ok) {
          throw new Error("Não foi possível carregar as fotos.");
        }

        const data = (await response.json()) as { photos: Photo[] };

        if (isMounted) {
          setPhotos(data.photos);
        }
      } catch (currentError) {
        if (isMounted) {
          setError(currentError instanceof Error ? currentError.message : "Erro inesperado.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadPhotos();

    return () => {
      isMounted = false;
    };
  }, [options.enabled, queryString]);

  return { photos, isLoading, error };
}
