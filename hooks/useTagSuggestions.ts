"use client";

import { useEffect, useState } from "react";

export function useTagSuggestions(query: string, enabled = true) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();

    if (!enabled || !trimmed) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    let isMounted = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: trimmed, limit: "8" });
        const response = await fetch(`/api/photos/tag-suggestions?${params.toString()}`, {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error("Não foi possível carregar sugestões.");
        }

        const data = (await response.json()) as { suggestions: string[] };

        if (isMounted) {
          setSuggestions(data.suggestions ?? []);
        }
      } catch (error) {
        if (isMounted && !(error instanceof DOMException && error.name === "AbortError")) {
          setSuggestions([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }, 200);

    return () => {
      isMounted = false;
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [enabled, query]);

  return { suggestions, isLoading };
}
