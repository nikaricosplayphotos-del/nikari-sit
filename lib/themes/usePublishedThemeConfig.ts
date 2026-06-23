"use client";

import { useEffect, useState } from "react";
import type { PublishedThemeConfig } from "@/lib/themes/publishedConfig";
import type { ThemeId } from "@/lib/themes/types";

export function usePublishedThemeConfig(themeId: ThemeId | null | undefined) {
  const [config, setConfig] = useState<PublishedThemeConfig | null>(null);
  const [loading, setLoading] = useState(Boolean(themeId));

  useEffect(() => {
    if (!themeId) {
      setConfig(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetch(`/api/themes/${themeId}/config`, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: PublishedThemeConfig | null) => {
        if (!cancelled) {
          setConfig(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setConfig(null);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [themeId]);

  return { config, loading };
}
