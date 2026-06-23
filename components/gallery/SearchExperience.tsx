"use client";

import { useEffect, useId, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { SearchModeHelpButton, SearchModeHelpPanel } from "@/components/gallery/SearchModeHelp";
import { SkeletonGrid } from "@/components/ui/SkeletonGrid";
import { usePhotos } from "@/hooks/usePhotos";
import { useTagSuggestions } from "@/hooks/useTagSuggestions";
import type { PhotoSearchMode } from "@/lib/types";

const MODES: { id: PhotoSearchMode; label: string }[] = [
  { id: "tags", label: "Tags" },
  { id: "cosplayer", label: "Cosplayer" }
];

export function SearchExperience() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = (searchParams.get("mode") === "cosplayer" ? "cosplayer" : "tags") as PhotoSearchMode;
  const initialQuery = searchParams.get("q") ?? "";

  const [mode, setMode] = useState<PhotoSearchMode>(initialMode);
  const [query, setQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [submittedMode, setSubmittedMode] = useState<PhotoSearchMode>(initialMode);
  const [helpOpen, setHelpOpen] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const listboxId = useId();

  const hasSubmittedSearch = Boolean(submittedQuery.trim());
  const showTagSuggestions = mode === "tags" && query.trim().length > 0;
  const { suggestions, isLoading: suggestionsLoading } = useTagSuggestions(query, showTagSuggestions);

  const { photos, isLoading, error } = usePhotos({
    query: submittedQuery,
    mode: submittedMode,
    enabled: hasSubmittedSearch
  });

  useEffect(() => {
    const nextMode = (searchParams.get("mode") === "cosplayer" ? "cosplayer" : "tags") as PhotoSearchMode;
    const nextQuery = searchParams.get("q") ?? "";
    setMode(nextMode);
    setQuery(nextQuery);
    setSubmittedMode(nextMode);
    setSubmittedQuery(nextQuery);
  }, [searchParams]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitSearch(query.trim());
  }

  function submitSearch(term: string) {
    const trimmed = term.trim();
    setSubmittedQuery(trimmed);
    setSubmittedMode(mode);
    setSuggestionsOpen(false);

    const params = new URLSearchParams();
    params.set("mode", mode);

    if (trimmed) {
      params.set("q", trimmed);
    }

    router.replace(`/busca?${params.toString()}`, { scroll: false });
  }

  function handleSuggestionSelect(tag: string) {
    setQuery(tag);
    submitSearch(tag);
  }

  return (
    <div className="relative mx-auto mt-6 w-full min-w-0 max-w-3xl overflow-visible sm:mt-10">
      <form
        onSubmit={handleSubmit}
        className="glass-panel [contain:layout] mx-auto w-full min-w-0 max-w-3xl overflow-visible rounded-[1.35rem] p-3 sm:rounded-[1.75rem] sm:p-2 md:rounded-[2rem]"
      >
        <div className="flex min-w-0 flex-col gap-3 sm:gap-2">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-2 sm:px-1 sm:pt-1">
            <div
              role="radiogroup"
              aria-label="Modo de busca"
              className="inline-flex min-h-9 max-w-full rounded-full border border-foreground/10 bg-overlay-soft/35 p-0.5"
            >
              {MODES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={mode === item.id}
                  onClick={() => setMode(item.id)}
                  className={`whitespace-nowrap rounded-full px-2.5 py-2 text-[10px] font-black uppercase tracking-[0.12em] transition sm:px-4 sm:text-xs ${
                    mode === item.id
                      ? "bg-accent/20 text-accent shadow-[0_0_14px_var(--accent-glow-soft)]"
                      : "text-foreground/45 hover:text-foreground/75"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <SearchModeHelpButton open={helpOpen} onToggle={() => setHelpOpen((current) => !current)} />
          </div>

          {helpOpen ? <SearchModeHelpPanel onClose={() => setHelpOpen(false)} /> : null}

          <div className="relative flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-2 sm:px-1 sm:pb-1">
            <div className="relative min-w-0 flex-1">
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSuggestionsOpen(true);
                }}
                onFocus={() => setSuggestionsOpen(true)}
                onBlur={(event) => {
                  const next = event.relatedTarget as Node | null;
                  if (event.currentTarget.parentElement?.contains(next)) {
                    return;
                  }

                  window.setTimeout(() => setSuggestionsOpen(false), 150);
                }}
                placeholder="Digite aqui..."
                enterKeyHint="search"
                inputMode="search"
                autoComplete="off"
                role="combobox"
                aria-expanded={showTagSuggestions && suggestionsOpen && suggestions.length > 0}
                aria-controls={listboxId}
                aria-autocomplete="list"
                className="orange-focus min-h-11 w-full min-w-0 rounded-2xl border border-transparent bg-overlay-soft/45 px-4 text-base text-foreground placeholder:text-foreground/35 sm:min-h-14 sm:rounded-full sm:px-6 sm:text-sm"
              />

              {showTagSuggestions && suggestionsOpen ? (
                <ul
                  id={listboxId}
                  role="listbox"
                  onMouseDown={(event) => event.preventDefault()}
                  className="absolute inset-x-0 top-[calc(100%+0.35rem)] z-50 max-h-56 overflow-y-auto rounded-2xl border border-foreground/10 bg-surface-card/95 p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.35)] backdrop-blur-md sm:rounded-[1.25rem]"
                >
                  {suggestionsLoading && !suggestions.length ? (
                    <li className="px-3 py-2 text-xs text-foreground/45">Buscando tags...</li>
                  ) : null}
                  {!suggestionsLoading && !suggestions.length ? (
                    <li className="px-3 py-2 text-xs text-foreground/45">Nenhuma tag encontrada.</li>
                  ) : null}
                  {suggestions.map((tag) => (
                    <li key={tag} role="option">
                      <button
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => handleSuggestionSelect(tag)}
                        className="w-full rounded-xl px-3 py-2 text-left text-sm text-foreground/85 transition hover:bg-accent/10 hover:text-accent-soft"
                      >
                        {tag}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <button
              type="submit"
              className="neon-button w-full shrink-0 rounded-2xl px-5 py-3 text-xs sm:w-auto sm:rounded-full sm:px-8 sm:py-4 sm:text-sm"
            >
              BUSCAR
            </button>
          </div>
        </div>
      </form>

      <div className="section-cv-auto mt-10 sm:mt-12">
        {isLoading ? <SkeletonGrid /> : null}
        {error ? <p className="text-center text-sm text-error">{error}</p> : null}
        {!isLoading && !error ? (
          hasSubmittedSearch ? (
            <GalleryGrid
              photos={photos}
              emptyTitle="Nenhum resultado"
              emptyDescription={
                submittedMode === "tags"
                  ? "Tente pesquisar por outra tag cadastrada."
                  : "Tente pesquisar por outro nome de cosplayer."
              }
            />
          ) : (
            <p className="text-center text-sm text-foreground/45">
              Digite um termo e escolha se deseja buscar por tags ou cosplayer.
            </p>
          )
        ) : null}
      </div>
    </div>
  );
}
