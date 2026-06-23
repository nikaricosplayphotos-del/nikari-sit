"use client";

import { createPortal } from "react-dom";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";

export type CosplayerLinkOption = {
  slug: string;
  cosplayer: string;
  photo_count: number;
};

type CosplayerLinkPickerProps = {
  value: string;
  onChange: (slug: string) => void;
  options: CosplayerLinkOption[];
};

function normalizeSearch(value: string) {
  return value.trim().toLowerCase();
}

export function CosplayerLinkPicker({ value, onChange, options }: CosplayerLinkPickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const [openUpward, setOpenUpward] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const searchId = `${listId}-search`;

  const sortedOptions = useMemo(
    () => [...options].sort((a, b) => a.cosplayer.localeCompare(b.cosplayer, "pt-BR", { sensitivity: "base" })),
    [options]
  );

  const filteredOptions = useMemo(() => {
    const needle = normalizeSearch(query);
    if (!needle) {
      return sortedOptions;
    }

    return sortedOptions.filter(
      (item) => item.cosplayer.toLowerCase().includes(needle) || item.slug.includes(needle)
    );
  }, [query, sortedOptions]);

  const selected = sortedOptions.find((item) => item.slug === value) ?? null;

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) {
      return;
    }

    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const preferredHeight = Math.min(360, Math.max(220, filteredOptions.length * 52 + 88));
    const shouldOpenUp = spaceBelow < preferredHeight && spaceAbove > spaceBelow;
    const maxHeight = Math.min(preferredHeight, Math.max(shouldOpenUp ? spaceAbove : spaceBelow, 160));

    setOpenUpward(shouldOpenUp);
    setMenuStyle({
      position: "fixed",
      left: rect.left,
      width: rect.width,
      maxHeight,
      zIndex: 120,
      top: shouldOpenUp ? undefined : rect.bottom + 6,
      bottom: shouldOpenUp ? window.innerHeight - rect.top + 6 : undefined
    });
  }, [filteredOptions.length, open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      searchRef.current?.focus();
    });

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !document.getElementById(listId)?.contains(target)) {
        setOpen(false);
        setQuery("");
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [listId, open]);

  function selectSlug(slug: string) {
    onChange(slug);
    setOpen(false);
    setQuery("");
  }

  const menu = open ? (
    <div
      id={listId}
      role="dialog"
      aria-label="Selecionar cosplayer"
      style={menuStyle}
      className={`overflow-hidden rounded-xl border border-foreground/10 bg-surface-elevated/98 shadow-[0_18px_50px_rgba(0,0,0,0.48)] backdrop-blur-xl admin-scroll-orange ${
        openUpward ? "origin-bottom" : "origin-top"
      }`}
    >
      <div className="border-b border-foreground/8 p-2">
        <label htmlFor={searchId} className="sr-only">
          Buscar cosplayer
        </label>
        <input
          ref={searchRef}
          id={searchId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nome ou slug..."
          className="w-full rounded-lg border border-foreground/10 bg-foreground/[0.04] px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-foreground/35 focus:border-accent/35"
        />
        <p className="mt-1.5 px-1 text-[10px] text-foreground/40">
          {filteredOptions.length} de {sortedOptions.length} cosplayers
        </p>
      </div>

      <ul role="listbox" className="max-h-[min(18rem,calc(100%-4.5rem))] overflow-y-auto p-1.5">
        <li role="presentation">
          <button
            type="button"
            role="option"
            aria-selected={!value}
            onClick={() => selectSlug("")}
            className={`w-full rounded-lg px-3 py-2.5 text-left transition hover:bg-foreground/[0.05] ${
              !value ? "bg-accent/12 text-[var(--accent-bright)]" : "text-foreground/70"
            }`}
          >
            <span className="block text-sm font-semibold">Sem vínculo</span>
            <span className="mt-0.5 block text-[11px] text-foreground/45">Nenhum card de cosplayer no perfil</span>
          </button>
        </li>

        {filteredOptions.length ? (
          filteredOptions.map((item) => {
            const isActive = item.slug === value;

            return (
              <li key={item.slug} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onClick={() => selectSlug(item.slug)}
                  className={`mt-1 w-full rounded-lg px-3 py-2.5 text-left transition hover:bg-foreground/[0.05] ${
                    isActive ? "bg-accent/12" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="min-w-0">
                      <span className={`block truncate text-sm font-semibold ${isActive ? "text-[var(--accent-bright)]" : "text-foreground/90"}`}>
                        {item.cosplayer}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-foreground/45">{item.slug}</span>
                    </span>
                    <span className="shrink-0 rounded-full border border-foreground/10 bg-foreground/[0.04] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-foreground/55">
                      {item.photo_count} fotos
                    </span>
                  </div>
                </button>
              </li>
            );
          })
        ) : (
          <li className="px-3 py-4 text-center text-sm text-foreground/45">Nenhum cosplayer encontrado.</li>
        )}
      </ul>
    </div>
  ) : null;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-foreground/10 bg-foreground/[0.04] px-3 py-2.5 text-left text-sm text-foreground transition hover:border-accent/35"
      >
        <span className="min-w-0">
          {selected ? (
            <>
              <span className="block truncate font-semibold text-foreground/90">{selected.cosplayer}</span>
              <span className="mt-0.5 block truncate text-[11px] text-foreground/45">
                {selected.slug} · {selected.photo_count} fotos
              </span>
            </>
          ) : (
            <>
              <span className="block font-semibold text-foreground/55">Sem vínculo</span>
              <span className="mt-0.5 block text-[11px] text-foreground/40">Escolha um cosplayer para vincular</span>
            </>
          )}
        </span>
        <span className="shrink-0 text-foreground/35" aria-hidden>
          {open ? "▴" : "▾"}
        </span>
      </button>

      {typeof document !== "undefined" && menu ? createPortal(menu, document.body) : null}
    </div>
  );
}
