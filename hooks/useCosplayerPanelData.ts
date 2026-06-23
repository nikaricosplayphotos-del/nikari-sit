"use client";

import { useEffect, useState } from "react";
import { isAdminOnlyCosplayerSlug } from "@/lib/photos/cosplayer";

type CacheEntry = {
  photoCount: number | null;
  profileExternalUrl: string | null;
  profileDisplayName: string | null;
  communityUser: { id: string; display_name: string | null } | null;
};

const cache = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<CacheEntry>>();

async function fetchCosplayerPanelData(slug: string): Promise<CacheEntry> {
  if (isAdminOnlyCosplayerSlug(slug)) {
    return {
      photoCount: null,
      profileExternalUrl: null,
      profileDisplayName: null,
      communityUser: null
    };
  }

  const cached = cache.get(slug);

  if (cached) {
    return cached;
  }

  const pending = inflight.get(slug);

  if (pending) {
    return pending;
  }

    const promise = (async () => {
    const [photosResult, profileResult] = await Promise.all([
      fetch(`/api/photos?cosplayerSlug=${encodeURIComponent(slug)}&countOnly=true`)
        .then((response) => response.json())
        .catch(() => null),
      fetch(`/api/cosplayer-profiles?slug=${encodeURIComponent(slug)}`)
        .then((response) => response.json())
        .catch(() => null)
    ]);

    const entry: CacheEntry = {
      photoCount:
        typeof photosResult?.count === "number"
          ? photosResult.count
          : Array.isArray(photosResult?.photos)
            ? photosResult.photos.length
            : null,
      profileExternalUrl: profileResult?.profile?.external_url ?? null,
      profileDisplayName: profileResult?.profile?.display_name ?? null,
      communityUser: profileResult?.communityUser ?? null
    };

    cache.set(slug, entry);
    inflight.delete(slug);
    return entry;
  })();

  inflight.set(slug, promise);
  return promise;
}

export function prefetchCosplayerPanelData(cosplayerSlug: string | null | undefined) {
  if (!cosplayerSlug || isAdminOnlyCosplayerSlug(cosplayerSlug)) {
    return;
  }

  void fetchCosplayerPanelData(cosplayerSlug);
}

export function useCosplayerPanelData(cosplayerSlug: string | null, enabled = true) {
  const [photoCount, setPhotoCount] = useState<number | null>(() => {
    if (!cosplayerSlug) {
      return null;
    }

    return cache.get(cosplayerSlug)?.photoCount ?? null;
  });
  const [profileExternalUrl, setProfileExternalUrl] = useState<string | null>(() => {
    if (!cosplayerSlug) {
      return null;
    }

    return cache.get(cosplayerSlug)?.profileExternalUrl ?? null;
  });
  const [profileDisplayName, setProfileDisplayName] = useState<string | null>(() => {
    if (!cosplayerSlug) {
      return null;
    }

    return cache.get(cosplayerSlug)?.profileDisplayName ?? null;
  });
  const [communityUser, setCommunityUser] = useState<{ id: string; display_name: string | null } | null>(() => {
    if (!cosplayerSlug) {
      return null;
    }

    return cache.get(cosplayerSlug)?.communityUser ?? null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled || !cosplayerSlug) {
      setPhotoCount(null);
      setProfileExternalUrl(null);
      setProfileDisplayName(null);
      setCommunityUser(null);
      setLoading(false);
      return;
    }

    const cached = cache.get(cosplayerSlug);

    if (cached) {
      setPhotoCount(cached.photoCount);
      setProfileExternalUrl(cached.profileExternalUrl);
      setProfileDisplayName(cached.profileDisplayName);
      setCommunityUser(cached.communityUser);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setPhotoCount(null);
    setProfileExternalUrl(null);
    setProfileDisplayName(null);
    setCommunityUser(null);

    void fetchCosplayerPanelData(cosplayerSlug).then((entry) => {
      if (cancelled) {
        return;
      }

      setPhotoCount(entry.photoCount);
      setProfileExternalUrl(entry.profileExternalUrl);
      setProfileDisplayName(entry.profileDisplayName);
      setCommunityUser(entry.communityUser);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [cosplayerSlug, enabled]);

  return { photoCount, profileExternalUrl, profileDisplayName, communityUser, loading };
}
