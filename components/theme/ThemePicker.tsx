"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "@/contexts/ThemeContext";
import type { ThemeDefinition } from "@/lib/theme/themes";

type ThemePickerProps = {
  className?: string;
  compact?: boolean;
};

/** Three brand dots: accent (largest), primary, secondary. */
function Swatches({ theme, size = 12 }: { theme: ThemeDefinition; size?: number }) {
  const dots = [theme.palette.accent, theme.palette.primary, theme.palette.secondary];
  return (
    <span className="inline-flex items-center" aria-hidden>
      {dots.map((c, i) => (
        <span
          key={`${theme.id}-${i}`}
          className="rounded-full border border-foreground/15"
          style={{
            background: c,
            width: size,
            height: size,
            marginLeft: i === 0 ? 0 : -size / 3,
            zIndex: dots.length - i,
          }}
        />
      ))}
    </span>
  );
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden>
      <path d="M4 6.5 8 10l4-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden>
      <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ThemePicker({ className = "", compact = false }: ThemePickerProps) {
  const { theme, definition, themes, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const listId = `${baseId}-list`;
  const optionId = (i: number) => `${baseId}-opt-${i}`;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return themes;
    return themes.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.personality.toLowerCase().includes(q) ||
        t.mood.toLowerCase().includes(q) ||
        t.mode.includes(q) ||
        t.categories.some((c) => c.toLowerCase().includes(q))
    );
  }, [query, themes]);

  // Focus search and highlight the current theme when opening.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const idx = filtered.findIndex((t) => t.id === theme);
    setActive(idx >= 0 ? idx : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Keep the highlight in range as the filter narrows.
  useEffect(() => {
    setActive((a) => Math.min(Math.max(0, a), Math.max(0, filtered.length - 1)));
  }, [filtered.length]);

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  // Keep the active option scrolled into view.
  useEffect(() => {
    if (!open) return;
    document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, open]);

  const choose = (t: ThemeDefinition, origin?: { x: number; y: number }) => {
    setTheme(t.id, origin);
    setOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => Math.min(filtered.length - 1, a + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(filtered.length - 1);
        break;
      case "Enter": {
        e.preventDefault();
        const t = filtered[active];
        if (t) choose(t);
        break;
      }
      case "Escape":
        e.preventDefault();
        setOpen(false);
        break;
    }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`theme-toggle group ${compact ? "theme-toggle--compact" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Tema atual: ${definition.name}. Trocar tema`}
        title="Trocar tema"
      >
        <Swatches theme={definition} size={compact ? 11 : 13} />
        {!compact ? (
          <span className="theme-toggle__label-wrap">
            <span className="theme-toggle__label">{definition.name}</span>
          </span>
        ) : null}
        <span className="text-foreground/55 transition-colors group-hover:text-foreground">
          <ChevronIcon />
        </span>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="glass-panel absolute right-0 z-[60] mt-2 w-[19rem] origin-top-right overflow-hidden rounded-xl p-2"
            role="dialog"
            aria-label="Seleção de tema"
          >
            <div className="mb-2 flex items-center gap-2 rounded-lg border border-foreground/12 bg-surface px-2.5 py-1.5 focus-within:border-accent/60">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden className="text-muted">
                <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
                <path d="m11 11 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Buscar tema…"
                className="w-full bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
                role="combobox"
                aria-expanded={open}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={filtered.length ? optionId(active) : undefined}
                aria-label="Buscar tema"
              />
            </div>

            <ul
              id={listId}
              role="listbox"
              aria-label="Temas disponíveis"
              className="nikari-scroll max-h-[19rem] overflow-y-auto pr-0.5"
            >
              {filtered.map((t, i) => {
                const isCurrent = t.id === theme;
                const isActive = i === active;
                return (
                  <li
                    key={t.id}
                    id={optionId(i)}
                    role="option"
                    aria-selected={isCurrent}
                    onMouseEnter={() => setActive(i)}
                    onClick={(e) => choose(t, { x: e.clientX, y: e.clientY })}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 ${
                      isActive ? "bg-foreground/8" : ""
                    }`}
                  >
                    <Swatches theme={t} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-medium text-foreground">{t.name}</span>
                        <span className="shrink-0 rounded-full border border-foreground/12 px-1.5 py-px text-[0.5625rem] font-semibold uppercase tracking-wide text-muted">
                          {t.mode === "light" ? "Claro" : "Escuro"}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted">{t.personality}</span>
                    </span>
                    {isCurrent ? (
                      <span className="shrink-0 text-accent" aria-hidden>
                        <CheckIcon />
                      </span>
                    ) : null}
                  </li>
                );
              })}
              {filtered.length === 0 ? (
                <li className="px-2 py-6 text-center text-sm text-muted">Nenhum tema encontrado</li>
              ) : null}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
