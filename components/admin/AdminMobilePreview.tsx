"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

/** Poco X6 Pro — viewport CSS ~1220×2712 @ 2.96 dpr */
const DEVICE_WIDTH = 412;
const DEVICE_HEIGHT = 916;
const DEVICE_LABEL = "Poco X6 Pro";
const PREVIEW_SCALE = 0.74;
const PREVIEW_PATH_KEY = "nikari-mobile-preview-path";
const PREVIEW_OPEN_KEY = "nikari-mobile-preview-open";

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden>
      <path
        d="M20 7v5h-5M4 17v-5h5M6.3 8.7A7.5 7.5 0 0 1 18 9.5M17.7 15.3A7.5 7.5 0 0 1 6 14.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function buildPreviewSrc(target: string) {
  const [path, queryString] = target.split("?");
  const params = new URLSearchParams(queryString ?? "");
  params.set("nikari_embed", "1");
  return `${path}?${params.toString()}`;
}

function AdminMobilePreviewContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isAdmin, isLoading } = useAuth();
  const [open, setOpen] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [previewTarget, setPreviewTarget] = useState("/");
  const [isFramed, setIsFramed] = useState(false);

  // Query flag OR running inside any iframe — the flag is lost when links
  // inside the preview navigate (e.g. clicking the brand → "/"), so we also
  // detect the iframe context to stop the preview from embedding itself.
  const isEmbedded = searchParams.get("nikari_embed") === "1" || isFramed;

  useEffect(() => {
    try {
      setIsFramed(window.self !== window.top);
    } catch {
      // Cross-origin access throws → we are definitely inside a frame.
      setIsFramed(true);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    setPreviewTarget(sessionStorage.getItem(PREVIEW_PATH_KEY) ?? "/");
    setOpen(sessionStorage.getItem(PREVIEW_OPEN_KEY) !== "0");
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || isLoading || !isAdmin || isEmbedded) {
      return;
    }

    if (pathname.startsWith("/admin") || pathname === "/login") {
      return;
    }

    const query = searchParams.toString();
    const target = query ? `${pathname}?${query}` : pathname;

    setPreviewTarget(target);
    sessionStorage.setItem(PREVIEW_PATH_KEY, target);
  }, [isAdmin, isEmbedded, isLoading, pathname, searchParams]);

  const previewSrc = useMemo(() => buildPreviewSrc(previewTarget), [previewTarget]);

  if (isLoading || !isAdmin || isEmbedded) {
    return null;
  }

  const scaledWidth = Math.round(DEVICE_WIDTH * PREVIEW_SCALE);
  const scaledHeight = Math.round(DEVICE_HEIGHT * PREVIEW_SCALE);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          sessionStorage.setItem(PREVIEW_OPEN_KEY, "1");
          setOpen(true);
        }}
        className="fixed bottom-6 right-6 z-[85] hidden items-center gap-2.5 rounded-full border border-accent/35 bg-surface/95 px-4 py-3 shadow-[0_0_28px_color-mix(in_srgb,var(--accent)_22%,transparent)] backdrop-blur-xl transition hover:border-accent/55 xl:inline-flex"
        aria-label="Abrir preview mobile admin"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
        </span>
        <span className="font-display text-[10px] font-black uppercase tracking-[0.18em] text-foreground/88">{DEVICE_LABEL}</span>
      </button>
    );
  }

  return (
    <aside
      aria-label="Preview mobile admin"
      className="pointer-events-none fixed bottom-6 right-6 top-24 z-[85] hidden xl:flex xl:flex-col"
    >
      <div className="pointer-events-auto flex max-h-full flex-col overflow-hidden rounded-[2rem] border border-foreground/10 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--accent)_8%,transparent),color-mix(in_srgb,var(--background)_98%,transparent)_38%)] p-3 shadow-[0_28px_90px_rgba(0,0,0,0.55),0_0_40px_color-mix(in_srgb,var(--accent)_8%,transparent)] backdrop-blur-2xl">
        <div className="mb-3 flex items-start justify-between gap-3 px-0.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="font-display text-[9px] font-black uppercase tracking-[0.24em] text-[var(--accent-bright)]">{DEVICE_LABEL}</p>
              <span className="rounded-full border border-success/30 bg-success/10 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.14em] text-success">
                Live
              </span>
            </div>
            <p className="mt-1 truncate text-[10px] text-foreground/42" title={previewTarget}>
              {previewTarget}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Link
              href={previewTarget.split("?")[0]}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-foreground/10 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/55 transition hover:border-accent/35 hover:text-[var(--accent-bright)]"
            >
              Site
            </Link>
            <button
              type="button"
              onClick={() => setReloadKey((value) => value + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-foreground/10 bg-foreground/[0.03] text-foreground/55 transition hover:border-accent/35 hover:text-[var(--accent-bright)]"
              aria-label="Recarregar preview mobile"
            >
              <RefreshIcon />
            </button>
            <button
              type="button"
              onClick={() => {
                sessionStorage.setItem(PREVIEW_OPEN_KEY, "0");
                setOpen(false);
              }}
              className="rounded-xl border border-foreground/10 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/55 transition hover:border-accent/35 hover:text-[var(--accent-bright)]"
              aria-label="Fechar preview mobile"
            >
              Fechar
            </button>
          </div>
        </div>

        <div className="relative mx-auto rounded-[1.75rem] border border-[#2f2f2f] bg-[#080808] p-[8px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]">
          <div
            className="pointer-events-none absolute left-1/2 top-[12px] z-10 h-[11px] w-[11px] -translate-x-1/2 rounded-full bg-[#050505] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"
            aria-hidden
          />

          <div
            className="overflow-hidden rounded-[1.35rem] bg-black"
            style={{ width: scaledWidth, height: scaledHeight }}
          >
            <iframe
              key={`${previewSrc}-${reloadKey}`}
              title="Preview mobile NIKARI"
              src={previewSrc}
              className="border-0 bg-black"
              style={{
                width: DEVICE_WIDTH,
                height: DEVICE_HEIGHT,
                transform: `scale(${PREVIEW_SCALE})`,
                transformOrigin: "top left"
              }}
            />
          </div>
        </div>

        <p className="mt-3 text-center text-[8px] leading-relaxed text-foreground/28">
          <span className="font-display font-bold uppercase tracking-[0.22em]">
            {DEVICE_LABEL} · {DEVICE_WIDTH}×{DEVICE_HEIGHT}px
          </span>
          <span className="mt-1 block text-foreground/22">Preview mobile · visível enquanto você estiver logado como admin</span>
        </p>
      </div>
    </aside>
  );
}

export function AdminMobilePreview() {
  return (
    <Suspense fallback={null}>
      <AdminMobilePreviewContent />
    </Suspense>
  );
}
