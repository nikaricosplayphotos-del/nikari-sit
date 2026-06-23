"use client";

import { forwardRef, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCloseOnAncestorScroll } from "@/hooks/useCloseOnAncestorScroll";
import { useFloatingMenuPosition } from "@/hooks/useFloatingMenuPosition";

export const COSPLAYER_AUTOCOMPLETE_MENU_SELECTOR = "[data-cosplayer-autocomplete-menu]";

type CosplayerAutocompleteInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  compact?: boolean;
};

export const CosplayerAutocompleteInput = forwardRef<HTMLInputElement, CosplayerAutocompleteInputProps>(
  function CosplayerAutocompleteInput(
    { value, onChange, placeholder = "Ex.: @cosplayer ou nome", disabled = false, compact = false },
    ref
  ) {
    const listId = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const activeQuery = value.trim();
    const showMenu = isOpen && activeQuery.length >= 2 && (isLoading || suggestions.length > 0);
    const menuPosition = useFloatingMenuPosition(inputRef, showMenu);

    useCloseOnAncestorScroll(showMenu, () => setIsOpen(false), COSPLAYER_AUTOCOMPLETE_MENU_SELECTOR);

    useEffect(() => {
      if (activeQuery.length < 2) {
        setSuggestions([]);
        setIsLoading(false);
        return;
      }

      const controller = new AbortController();
      setIsLoading(true);

      const timeout = window.setTimeout(() => {
        void fetch(`/api/admin/cosplayers?suggest=${encodeURIComponent(activeQuery)}`, {
          signal: controller.signal,
          credentials: "same-origin"
        })
          .then(async (response) => {
            if (!response.ok) {
              setSuggestions([]);
              return;
            }

            const data = (await response.json()) as { suggestions?: string[] };
            setSuggestions(
              (data.suggestions ?? []).filter((item) => item.toLowerCase() !== activeQuery.toLowerCase())
            );
          })
          .catch(() => setSuggestions([]))
          .finally(() => setIsLoading(false));
      }, 200);

      return () => {
        controller.abort();
        window.clearTimeout(timeout);
      };
    }, [activeQuery]);

    const inputClass = compact
      ? "orange-focus w-full rounded-lg border border-foreground/10 bg-black/30 px-2.5 py-2 text-xs text-foreground placeholder:text-foreground/30"
      : "orange-focus w-full rounded-xl border border-foreground/10 bg-black/30 px-3 py-2.5 text-sm text-foreground placeholder:text-foreground/30";

    const suggestionsMenu =
      showMenu && menuPosition && typeof document !== "undefined"
        ? createPortal(
            <ul
              id={`${listId}-listbox`}
              data-cosplayer-autocomplete-menu=""
              role="listbox"
              className="fixed z-[200] max-h-44 overflow-y-auto rounded-xl border border-foreground/10 bg-surface-elevated p-1 shadow-[0_18px_50px_rgba(0,0,0,0.55)]"
              style={{
                left: menuPosition.left,
                width: menuPosition.width,
                top: menuPosition.top,
                bottom: menuPosition.bottom
              }}
            >
              {isLoading ? (
                <li className="px-3 py-2 text-xs text-foreground/40">Buscando cosplayers...</li>
              ) : (
                suggestions.map((suggestion) => (
                  <li key={suggestion}>
                    <button
                      type="button"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        onChange(suggestion);
                        setIsOpen(false);
                      }}
                      className="w-full rounded-lg px-3 py-2 text-left text-sm text-foreground/75 transition hover:bg-foreground/[0.05] hover:text-accent"
                    >
                      {suggestion}
                    </button>
                  </li>
                ))
              )}
            </ul>,
            document.body
          )
        : null;

    return (
      <div className="relative">
        <input
          ref={(node) => {
            inputRef.current = node;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          id={listId}
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => window.setTimeout(() => setIsOpen(false), 180)}
          disabled={disabled}
          placeholder={placeholder}
          className={inputClass}
          autoComplete="off"
          role="combobox"
          aria-expanded={showMenu}
          aria-controls={showMenu ? `${listId}-listbox` : undefined}
        />
        {suggestionsMenu}
      </div>
    );
  }
);
