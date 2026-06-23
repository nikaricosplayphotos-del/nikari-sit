"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CosplayMediaPreview } from "../CosplayImageUpload";

type LightboxState = {
  urls: string[];
  index: number;
  label?: string;
};

type LightboxContextValue = {
  open: (urls: string | string[], index?: number, label?: string) => void;
};

const LightboxContext = createContext<LightboxContextValue | null>(null);

export function useCosplayLightbox() {
  const ctx = useContext(LightboxContext);
  if (!ctx) {
    throw new Error("useCosplayLightbox must be used within CosplayLightboxProvider");
  }
  return ctx;
}

export function CosplayLightboxProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LightboxState | null>(null);

  const open = useCallback((urls: string | string[], index = 0, label?: string) => {
    const list = (Array.isArray(urls) ? urls : [urls]).filter(Boolean);
    if (!list.length) return;
    setState({ urls: list, index: Math.min(index, list.length - 1), label });
  }, []);

  const close = useCallback(() => setState(null), []);

  useEffect(() => {
    if (!state) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") {
        setState((current) =>
          current
            ? { ...current, index: Math.min(current.index + 1, current.urls.length - 1) }
            : current
        );
      }
      if (event.key === "ArrowLeft") {
        setState((current) => (current ? { ...current, index: Math.max(current.index - 1, 0) } : current));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state, close]);

  return (
    <LightboxContext.Provider value={{ open }}>
      {children}
      {state ? (
        <div
          className="fixed inset-0 z-[120] flex flex-col bg-black/92 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Visualização em tela cheia"
          onClick={close}
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <p className="truncate text-sm text-white/70">{state.label ?? "Visualização"}</p>
            <button
              type="button"
              onClick={close}
              className="rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:bg-white/10"
            >
              Fechar
            </button>
          </div>

          {state.urls.length > 1 ? (
            <div
              className="grid max-h-[28vh] shrink-0 grid-cols-2 gap-2 overflow-y-auto px-4 pb-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
              onClick={(event) => event.stopPropagation()}
            >
              {state.urls.map((url, index) => (
                <button
                  key={`${url}-${index}`}
                  type="button"
                  onClick={() => setState((current) => (current ? { ...current, index } : current))}
                  className={`relative aspect-[3/4] overflow-hidden rounded-xl border transition ${
                    index === state.index ? "border-[#ffb7d5] ring-2 ring-[#ffb7d5]/40" : "border-white/10 hover:border-white/25"
                  }`}
                >
                  <CosplayMediaPreview src={url} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}

          <div className="flex min-h-0 flex-1 items-center justify-center p-4" onClick={(event) => event.stopPropagation()}>
            <CosplayMediaPreview
              src={state.urls[state.index]}
              className="max-h-[calc(100dvh-8rem)] max-w-[min(96vw,1200px)] object-contain"
              controls
            />
          </div>
        </div>
      ) : null}
    </LightboxContext.Provider>
  );
}

export function CosplayPreviewThumb({
  src,
  alt = "",
  size = "sm",
  onClick
}: {
  src: string;
  alt?: string;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
}) {
  const sizeClass =
    size === "lg"
      ? "h-48 w-full sm:h-56"
      : size === "md"
        ? "h-28 w-28"
        : "h-16 w-16";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black/30 transition hover:border-[#ffb7d5]/40 ${sizeClass}`}
      title="Ver em tela cheia"
    >
      <CosplayMediaPreview src={src} alt={alt} className="h-full w-full object-cover transition group-hover:scale-[1.03]" />
      <span className="pointer-events-none absolute inset-0 bg-black/0 transition group-hover:bg-black/10" />
    </button>
  );
}
