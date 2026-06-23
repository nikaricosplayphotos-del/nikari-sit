"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { CosplayMediaPreview } from "./CosplayImageUpload";
import { CosplayReferenceLightbox, type CosplayReferenceLightboxItem } from "./CosplayReferenceLightbox";

type CosplayReferencesCompareViewProps = {
  items: CosplayReferenceLightboxItem[];
  onClose: () => void;
};

function getCompareGridClass(count: number) {
  if (count === 1) return "grid-cols-1 max-w-md mx-auto w-full";
  if (count === 2) return "grid-cols-2";
  if (count === 3) return "grid-cols-1 sm:grid-cols-3";
  return "grid-cols-2 md:grid-cols-3 xl:grid-cols-4";
}

function buildHeaderSubtitle(items: CosplayReferenceLightboxItem[]) {
  if (items.length <= 4) {
    return items.map((item) => item.title).join(" · ");
  }

  const preview = items
    .slice(0, 3)
    .map((item) => item.title)
    .join(" · ");
  return `${preview} · +${items.length - 3}`;
}

type CompareTileProps = {
  item: CosplayReferenceLightboxItem;
  onOpen: () => void;
};

function CompareTile({ item, onOpen }: CompareTileProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full flex-col overflow-hidden rounded-xl border border-foreground/10 bg-surface-card text-left transition hover:border-[#ffb7d5]/40"
      aria-label={`Ampliar ${item.title}`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--photo-mat)]">
        <div className="absolute inset-0 flex items-center justify-center p-2">
          <CosplayMediaPreview src={item.src} alt={item.title} className="max-h-full max-w-full object-contain" />
        </div>
      </div>
      <div className="border-t border-foreground/8 px-2.5 py-2">
        <p className="line-clamp-1 text-xs font-medium leading-snug text-foreground/85">{item.title}</p>
        <p className="mt-0.5 line-clamp-1 text-[10px] leading-snug text-foreground/50">{item.typeLabel}</p>
      </div>
    </button>
  );
}

export function CosplayReferencesCompareView({ items, onClose }: CosplayReferencesCompareViewProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const gridClass = useMemo(() => getCompareGridClass(items.length), [items.length]);
  const headerSubtitle = useMemo(() => buildHeaderSubtitle(items), [items]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      if (lightboxIndex !== null) {
        setLightboxIndex(null);
        return;
      }

      onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, onClose]);

  if (typeof document === "undefined" || items.length === 0) {
    return null;
  }

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[215] flex flex-col bg-black/94 p-3 sm:p-5"
        role="dialog"
        aria-modal="true"
        aria-label="Comparar referências selecionadas"
      >
        <div className="mb-3 flex shrink-0 items-start justify-between gap-3">
          <div className="min-w-0 flex-1 pr-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#ffb7d5]/75">Comparação</p>
            <h3 className="mt-1 text-lg font-semibold text-foreground">
              Comparando {items.length} referência{items.length === 1 ? "" : "s"}
            </h3>
            <p className="mt-1 line-clamp-2 text-xs text-foreground/50">{headerSubtitle}</p>
            <p className="mt-1 text-[11px] text-foreground/35">Clique em uma imagem para ampliar.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full border border-foreground/15 bg-black/50 px-3 py-1.5 text-sm text-foreground/80 transition hover:border-[#ffb7d5]/45 hover:text-foreground"
          >
            Fechar
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className={`grid gap-3 ${gridClass}`}>
            {items.map((item, index) => (
              <CompareTile key={item.id} item={item} onOpen={() => setLightboxIndex(index)} />
            ))}
          </div>
        </div>
      </div>

      {lightboxIndex !== null ? (
        <CosplayReferenceLightbox
          items={items}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
        />
      ) : null}
    </>,
    document.body
  );
}
