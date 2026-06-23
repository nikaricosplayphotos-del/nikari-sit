"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { VitrinePhotoPreviewModal } from "@/components/admin/VitrinePhotoPreviewModal";
import { visiblePhotoTags } from "@/lib/photos/fileNameTag";
import { ADMIN_VITRINE_PICKER_QUALITY, ADMIN_VITRINE_PICKER_SIZES } from "@/lib/photos/constants";
import { normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import { getPhotoPreviewUrl } from "@/lib/photos/urls";
import { formatVisibleTag } from "@/lib/photos/tags";
import type { Photo } from "@/lib/types";
import { addPhotoToVitrineAction } from "@/services/adminActions";
import { VITRINE_MAX_PHOTOS, VITRINE_PICKER_PAGE_SIZE } from "@/lib/photos/vitrine";
import type { VitrinePickerMode } from "@/services/photos/vitrinePickerOps";

type VitrineAcervoPickerProps = {
  includedIds: Set<string>;
  onPhotoAdded: (photo: Photo) => void;
  vitrineFull?: boolean;
};

type PickerResponse = {
  photos: Photo[];
  scanOffset: number;
  hasMore: boolean;
  totalEligible: number | null;
};

const VITRINE_PICKER_GRID_CLASS =
  "grid grid-cols-2 gap-3 sm:justify-items-start sm:[grid-template-columns:repeat(auto-fill,10.75rem)] md:[grid-template-columns:repeat(auto-fill,11.75rem)] lg:[grid-template-columns:repeat(auto-fill,13rem)] xl:[grid-template-columns:repeat(auto-fill,14rem)]";

export function VitrineAcervoPicker({ includedIds, onPhotoAdded, vitrineFull = false }: VitrineAcervoPickerProps) {
  const [items, setItems] = useState<Photo[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalEligible, setTotalEligible] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [mode, setMode] = useState<VitrinePickerMode>("cosplayer");
  const [previewPhoto, setPreviewPhoto] = useState<Photo | null>(null);
  const [isPending, startTransition] = useTransition();

  const requestVersionRef = useRef(0);
  const pageOffsetsRef = useRef<Map<number, number>>(new Map([[1, 0]]));

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => window.clearTimeout(timeout);
  }, [search]);

  const fetchPage = useCallback(
    async (options: { page: number; offset: number; term: string; pickerMode: VitrinePickerMode }) => {
      const version = ++requestVersionRef.current;
      const params = new URLSearchParams({
        scanOffset: String(options.offset),
        mode: options.pickerMode,
        limit: String(VITRINE_PICKER_PAGE_SIZE)
      });

      if (options.term) {
        params.set("q", options.term);
      }

      const response = await fetch(`/api/admin/vitrine-picker?${params.toString()}`);

      if (!response.ok) {
        throw new Error("Não foi possível carregar o acervo.");
      }

      const payload = (await response.json()) as PickerResponse;

      if (version !== requestVersionRef.current) {
        return null;
      }

      return payload;
    },
    []
  );

  const loadPage = useCallback(
    async (page: number) => {
      setLoading(true);
      setError(null);

      const offset = debouncedSearch
        ? (page - 1) * VITRINE_PICKER_PAGE_SIZE
        : (pageOffsetsRef.current.get(page) ?? 0);

      try {
        const payload = await fetchPage({
          page,
          offset,
          term: debouncedSearch,
          pickerMode: mode
        });

        if (!payload) {
          return;
        }

        setItems(payload.photos);
        setCurrentPage(page);
        setHasMore(payload.hasMore);
        setTotalEligible(payload.totalEligible);

        if (!debouncedSearch) {
          pageOffsetsRef.current.set(page + 1, payload.scanOffset);
        }
      } catch (loadError) {
        setItems([]);
        setHasMore(false);
        setError(loadError instanceof Error ? loadError.message : "Erro ao carregar fotos.");
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearch, fetchPage, mode]
  );

  useEffect(() => {
    pageOffsetsRef.current = new Map([[1, 0]]);
    setCurrentPage(1);
    void loadPage(1);
  }, [debouncedSearch, mode, loadPage]);

  const totalPages = useMemo(() => {
    if (debouncedSearch && totalEligible !== null) {
      return Math.max(1, Math.ceil(totalEligible / VITRINE_PICKER_PAGE_SIZE));
    }

    return null;
  }, [debouncedSearch, totalEligible]);

  const canGoNext = totalPages !== null ? currentPage < totalPages : hasMore;

  const visibleItems = useMemo(
    () => items.filter((photo) => !includedIds.has(photo.id) && !photo.vitrine_included),
    [includedIds, items]
  );

  function goToPage(page: number) {
    if (page < 1 || loading || page === currentPage) {
      return;
    }

    if (totalPages !== null && page > totalPages) {
      return;
    }

    if (totalPages === null && page > currentPage && !hasMore) {
      return;
    }

    void loadPage(page);
  }

  function addPhoto(photo: Photo) {
    if (vitrineFull) {
      setError(`A vitrine aceita no máximo ${VITRINE_MAX_PHOTOS} fotos. Remova uma antes de adicionar outra.`);
      return;
    }

    startTransition(async () => {
      await addPhotoToVitrineAction(photo.id);
      onPhotoAdded({ ...photo, vitrine_included: true, vitrine_hidden: false });
      setItems((current) => current.filter((item) => item.id !== photo.id));
    });
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#121212] p-4 sm:p-5">
      <div>
        <h2 className="font-display text-sm font-black uppercase tracking-[0.14em] text-white">Adicionar do acervo</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/45">
          Todas as fotos <span className="text-emerald-400">completas</span> do site (cosplayer + tag).{" "}
          {VITRINE_PICKER_PAGE_SIZE} por página — até {VITRINE_MAX_PHOTOS} fotos na vitrine.
        </p>
        {vitrineFull ? (
          <p className="mt-3 rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2 text-sm text-amber-100">
            Limite de {VITRINE_MAX_PHOTOS} fotos atingido. Remova uma da lista abaixo para adicionar outra.
          </p>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={mode === "tags" ? "Filtrar por tag…" : "Filtrar por cosplayer…"}
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-4 py-2.5 text-sm text-white placeholder:text-white/30"
        />
        <select
          value={mode}
          onChange={(event) => setMode(event.target.value as VitrinePickerMode)}
          className="rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white"
        >
          <option value="cosplayer">Cosplayer</option>
          <option value="tags">Tag</option>
        </select>
      </div>

      <p className="mt-3 text-xs text-white/35">
        {loading
          ? "Carregando acervo…"
          : debouncedSearch && totalEligible !== null
            ? `Página ${currentPage} de ${totalPages} · ${totalEligible} resultado(s) fora da vitrine`
            : `Página ${currentPage} · ${visibleItems.length} foto(s) nesta página${hasMore ? " · há mais páginas" : ""}`}
      </p>

      {error ? <p className="mt-3 text-sm text-red-400">{error}</p> : null}

      {!loading && !visibleItems.length ? (
        <p className="mt-6 text-sm text-white/35">
          {debouncedSearch
            ? "Nenhuma foto completa encontrada com esse filtro nesta página."
            : "Nenhuma foto completa disponível fora da vitrine nesta página."}
        </p>
      ) : null}

      <div className={`mt-4 ${VITRINE_PICKER_GRID_CLASS}`}>
        {visibleItems.map((photo) => {
          const cosplayer = normalizeCosplayerInput(photo.cosplayer) || "Sem cosplayer";
          const tags = visiblePhotoTags(photo.tags);
          const primaryTag = tags[0] ? formatVisibleTag(tags[0]) : "Sem tag";

          return (
            <article key={photo.id} className="w-full max-w-[14rem] overflow-hidden rounded-xl border border-white/10 bg-black/20">
              <button
                type="button"
                onClick={() => setPreviewPhoto(photo)}
                className="relative block aspect-[2/3] w-full overflow-hidden bg-white/5"
                aria-label={`Ver foto de ${cosplayer} em tela cheia`}
              >
                <Image
                  src={getPhotoPreviewUrl(photo)}
                  alt={cosplayer}
                  fill
                  sizes={ADMIN_VITRINE_PICKER_SIZES}
                  quality={ADMIN_VITRINE_PICKER_QUALITY}
                  className="object-cover transition duration-200 hover:scale-[1.02]"
                  loading="lazy"
                />
              </button>

              <div className="space-y-2 p-3">
                <p className="truncate text-sm font-semibold text-white">{cosplayer}</p>
                <p className="truncate text-xs text-white/40">{primaryTag}</p>
                <button
                  type="button"
                  disabled={isPending || vitrineFull}
                  onClick={() => addPhoto(photo)}
                  className="w-full rounded-lg border border-[#ff6600]/35 bg-[#ff6600]/10 px-3 py-2 text-xs font-semibold text-[#ff9a3d] transition hover:border-[#ff6600]/55 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Adicionar à vitrine
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          disabled={loading || currentPage <= 1}
          onClick={() => goToPage(currentPage - 1)}
          className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-white/70 transition hover:border-[#ff6600]/35 disabled:cursor-not-allowed disabled:opacity-35"
        >
          ← Anterior
        </button>

        <span className="text-xs text-white/45">
          Página {currentPage}
          {totalPages !== null ? ` de ${totalPages}` : null}
        </span>

        <button
          type="button"
          disabled={loading || !canGoNext}
          onClick={() => goToPage(currentPage + 1)}
          className="rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-white/70 transition hover:border-[#ff6600]/35 disabled:cursor-not-allowed disabled:opacity-35"
        >
          Próxima →
        </button>
      </div>

      {previewPhoto ? <VitrinePhotoPreviewModal photo={previewPhoto} onClose={() => setPreviewPhoto(null)} /> : null}
    </section>
  );
}
