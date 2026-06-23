"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useCallback, useEffect, useState, useTransition } from "react";
import { useAuth } from "@/hooks/useAuth";

type FavoriteButtonProps = {
  photoId: string;
  className?: string;
  compact?: boolean;
};

export function FavoriteButton({ photoId, className = "", compact = false }: FavoriteButtonProps) {
  const pathname = usePathname();
  const { profile, isActive } = useAuth();
  const [favorited, setFavorited] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isActive) {
      setLoaded(true);
      return;
    }

    void fetch("/api/favorites", { credentials: "same-origin" })
      .then((response) => response.json())
      .then((payload: { photoIds?: string[] }) => {
        setFavorited(Boolean(payload.photoIds?.includes(photoId)));
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, [isActive, photoId]);

  const toggle = useCallback(() => {
    if (!isActive) {
      return;
    }

    startTransition(async () => {
      const response = await fetch("/api/favorites", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId })
      });

      const payload = (await response.json()) as { favorited?: boolean; error?: string };

      if (response.ok && typeof payload.favorited === "boolean") {
        setFavorited(payload.favorited);
      }
    });
  }, [isActive, photoId]);

  if (!loaded) {
    return null;
  }

  if (!profile) {
    return (
      <a
        href={`/login?redirectTo=${encodeURIComponent(pathname)}`}
        className={`inline-flex items-center justify-center gap-2 rounded-full border border-foreground/12 bg-foreground/[0.03] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-foreground/65 transition hover:border-accent/35 hover:text-accent ${className}`}
      >
        {compact ? "♡ Login" : "♡ Faça login para favoritar"}
      </a>
    );
  }

  if (!isActive) {
    return (
      <p className={`text-xs text-foreground/45 ${className}`}>
        Conta aguardando aprovação para favoritar.
      </p>
    );
  }

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={toggle}
      aria-pressed={favorited}
      className={`inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-xs font-black uppercase tracking-[0.12em] transition disabled:opacity-55 ${
        favorited
          ? "border-accent/45 bg-accent/15 text-accent shadow-[0_0_20px_color-mix(in_srgb,var(--accent)_15%,transparent)]"
          : "border-foreground/12 bg-foreground/[0.03] text-foreground/70 hover:border-accent/35 hover:text-accent"
      } ${className}`}
    >
      {favorited ? "♥ Favoritada" : "♡ Favoritar"}
    </button>
  );
}
