"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCloseOnAncestorScroll } from "@/hooks/useCloseOnAncestorScroll";
import { useFloatingMenuPosition } from "@/hooks/useFloatingMenuPosition";
import { getAdminTagChipClass } from "@/lib/photos/tagColors";
import { formatVisibleTag, getActiveTagInputSegment, mergeTags, parseTagsInput } from "@/lib/photos/tags";

export const TAG_AUTOCOMPLETE_MENU_SELECTOR = "[data-tag-autocomplete-menu]";

export type TagAutocompleteInputHandle = {
  commitPending: () => string[];
};

type TagAutocompleteInputProps = {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  compact?: boolean;
  suggestUpward?: boolean;
};

export const TagAutocompleteInput = forwardRef<TagAutocompleteInputHandle, TagAutocompleteInputProps>(function TagAutocompleteInput(
  {
    tags,
    onChange,
    placeholder = "Ex.: Ahri, League of Legends",
    disabled = false,
    compact = false,
    suggestUpward = false
  },
  ref
) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const activeQuery = getActiveTagInputSegment(inputValue);
  const showMenu = isOpen && Boolean(activeQuery) && (isLoading || suggestions.length > 0);
  const menuPosition = useFloatingMenuPosition(inputRef, showMenu, { suggestUpward });

  useCloseOnAncestorScroll(showMenu, () => setIsOpen(false), TAG_AUTOCOMPLETE_MENU_SELECTOR);

  useEffect(() => {
    if (!activeQuery) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);

    const timeout = window.setTimeout(() => {
      void fetch(`/api/admin/tags?suggest=${encodeURIComponent(activeQuery)}`, {
        signal: controller.signal,
        credentials: "same-origin"
      })
        .then(async (response) => {
          if (!response.ok) {
            setSuggestions([]);
            return;
          }

          const data = (await response.json()) as { suggestions?: string[] };
          setSuggestions((data.suggestions ?? []).filter((tag) => !tags.some((current) => current.toLowerCase() === tag.toLowerCase())));
        })
        .catch(() => {
          setSuggestions([]);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }, 200);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [activeQuery, tags]);

  function addTagsFromRaw(raw: string): string[] {
    const parsed = parseTagsInput(raw);

    if (!parsed.length) {
      return tags;
    }

    const next = mergeTags(tags, parsed);
    onChange(next);
    setInputValue("");
    setSuggestions([]);
    setIsOpen(false);
    return next;
  }

  function addTag(raw: string): string[] {
    return addTagsFromRaw(raw);
  }

  function commitPending(): string[] {
    if (!inputValue.trim()) {
      return tags;
    }

    return addTagsFromRaw(inputValue);
  }

  useImperativeHandle(ref, () => ({ commitPending }), [inputValue, tags]);

  function removeTag(tag: string) {
    onChange(tags.filter((current) => current !== tag));
  }

  function handleInputChange(value: string) {
    if (!value.includes(",")) {
      setInputValue(value);
      setIsOpen(true);
      return;
    }

    const segments = value.split(",");
    const remainder = segments.pop() ?? "";
    const completed = segments.join(",");

    if (completed.trim() && !remainder.trim()) {
      setInputValue(value);
      setIsOpen(false);
      return;
    }

    if (completed.trim() && remainder.trim()) {
      const parsed = parseTagsInput(completed);

      if (parsed.length) {
        onChange(mergeTags(tags, parsed));
        setSuggestions([]);
      }

      setInputValue(remainder);
      setIsOpen(true);
      return;
    }

    setInputValue(value);
    setIsOpen(true);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      addTagsFromRaw(inputValue);
    }

    if (event.key === "Backspace" && !inputValue && tags.length) {
      onChange(tags.slice(0, -1));
    }
  }

  const inputClass = compact
    ? "orange-focus w-full rounded-lg border border-white/10 bg-black/30 px-2.5 py-2 text-xs text-white placeholder:text-white/30"
    : "orange-focus w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white placeholder:text-white/30";

  const suggestionsMenu =
    showMenu && menuPosition && typeof document !== "undefined"
      ? createPortal(
          <ul
            id={`${listId}-listbox`}
            data-tag-autocomplete-menu=""
            role="listbox"
            className="fixed z-[200] max-h-44 overflow-y-auto rounded-xl border border-white/10 bg-[#111214] p-1 shadow-[0_18px_50px_rgba(0,0,0,0.55)]"
            style={{
              left: menuPosition.left,
              width: menuPosition.width,
              top: menuPosition.top,
              bottom: menuPosition.bottom
            }}
          >
            {isLoading ? (
              <li className="px-3 py-2 text-xs text-white/40">Buscando tags...</li>
            ) : (
              suggestions.map((suggestion) => (
                <li key={suggestion}>
                  <button
                    type="button"
                    onMouseDown={(event) => {
                      event.preventDefault();
                      addTag(suggestion);
                    }}
                    className="w-full rounded-lg px-3 py-2 text-left text-sm text-white/75 transition hover:bg-white/[0.05] hover:text-[#ff6600]"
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
    <div className={compact ? "space-y-1.5" : "space-y-2"}>
      {tags.length ? (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => removeTag(tag)}
              disabled={disabled}
              className={getAdminTagChipClass(tag, compact)}
              aria-label={`Remover tag ${tag}`}
            >
              <span className="truncate">{formatVisibleTag(tag)}</span>
              <span aria-hidden>×</span>
            </button>
          ))}
        </div>
      ) : null}

      <div className="relative">
        <input
          ref={inputRef}
          id={listId}
          value={inputValue}
          onChange={(event) => handleInputChange(event.target.value)}
          onFocus={() => setIsOpen(true)}
          onBlur={() => {
            window.setTimeout(() => setIsOpen(false), 180);
          }}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={placeholder}
          className={inputClass}
          autoComplete="off"
          role="combobox"
          aria-expanded={showMenu}
          aria-controls={showMenu ? `${listId}-listbox` : undefined}
        />
      </div>

      {suggestionsMenu}

      <p className="text-[10px] text-white/30">Separe com vírgula. Tags repetidas são ignoradas.</p>
    </div>
  );
});
