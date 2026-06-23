"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { CosplayerAutocompleteInput } from "@/components/admin/CosplayerAutocompleteInput";
import { PhotoEditPresetFieldset } from "@/components/admin/PhotoEditPresetFieldset";
import { TagAutocompleteInput, type TagAutocompleteInputHandle } from "@/components/admin/TagAutocompleteInput";
import { PLACEHOLDER_COSPLAYER_NAME } from "@/lib/photos/groupPhoto";
import type { CosplayerBulkMode, PhotoEditPreset, TagsBulkMode } from "@/lib/types";
import { bulkUpdatePhotosMetadataAction } from "@/services/adminActions";

type BulkEditModalProps = {
  open: boolean;
  photoIds: string[];
  onClose: () => void;
  onApplied: () => void;
};

const FIELD_MODES = [
  { value: "skip", label: "Não alterar" },
  { value: "add", label: "Adicionar" },
  { value: "replace", label: "Substituir" },
  { value: "remove", label: "Remover" }
] as const;

function showsCosplayerInput(mode: CosplayerBulkMode) {
  return mode === "add" || mode === "replace";
}

function showsTagsInput(mode: TagsBulkMode) {
  return mode === "add" || mode === "replace" || mode === "remove";
}

type FieldModeRowProps<T extends string> = {
  fieldLabel: string;
  name: string;
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
};

function FieldModeRow<T extends string>({ fieldLabel, name, value, onChange, disabled = false }: FieldModeRowProps<T>) {
  return (
    <div className={disabled ? "pointer-events-none opacity-45" : ""}>
      <p className="text-sm font-semibold text-white">{fieldLabel}</p>
      <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {FIELD_MODES.map((mode) => (
          <label
            key={mode.value}
            className="flex min-w-0 cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.02] px-2 py-2.5"
          >
              <input
                type="radio"
                name={name}
                value={mode.value}
                checked={value === mode.value}
                onChange={() => onChange(mode.value as T)}
                className="shrink-0 accent-[#ff6600]"
                disabled={disabled}
              />
              <span className="whitespace-nowrap text-[11px] leading-none text-white/75">{mode.label}</span>
            </label>
          ))}
      </div>
    </div>
  );
}

export function BulkEditModal({ open, photoIds, onClose, onApplied }: BulkEditModalProps) {
  const [preset, setPreset] = useState<PhotoEditPreset | null>(null);
  const [cosplayerMode, setCosplayerMode] = useState<CosplayerBulkMode>("skip");
  const [cosplayer, setCosplayer] = useState("");
  const [tagsMode, setTagsMode] = useState<TagsBulkMode>("skip");
  const [tags, setTags] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const tagInputRef = useRef<TagAutocompleteInputHandle>(null);

  const tagsLocked = preset === "grupo";

  useEffect(() => {
    if (!open) {
      return;
    }

    setPreset(null);
    setCosplayerMode("skip");
    setCosplayer("");
    setTagsMode("skip");
    setTags([]);
    setError("");

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) {
    return null;
  }

  function handleApply() {
    setError("");

    if (preset === "grupo") {
      startTransition(async () => {
        try {
          await bulkUpdatePhotosMetadataAction({
            photoIds,
            preset: "grupo"
          });
          onApplied();
          onClose();
        } catch (caughtError) {
          setError(caughtError instanceof Error ? caughtError.message : "Não foi possível aplicar as alterações.");
        }
      });
      return;
    }

    const committedTags = tagInputRef.current?.commitPending() ?? tags;

    if (preset === "dash") {
      if (showsTagsInput(tagsMode) && !committedTags.length) {
        setError("Informe ao menos uma tag para aplicar.");
        return;
      }

      startTransition(async () => {
        try {
          const result = await bulkUpdatePhotosMetadataAction({
            photoIds,
            preset: "dash",
            tagsMode: tagsMode === "skip" ? undefined : tagsMode,
            tags: showsTagsInput(tagsMode) ? committedTags : undefined
          });

          if (!result.updatedIds.length) {
            setError("Nenhuma foto foi alterada.");
            return;
          }

          onApplied();
          onClose();
        } catch (caughtError) {
          setError(caughtError instanceof Error ? caughtError.message : "Não foi possível aplicar as alterações.");
        }
      });
      return;
    }

    if (showsTagsInput(tagsMode) && !committedTags.length) {
      setError("Informe ao menos uma tag para aplicar.");
      return;
    }

    if (showsCosplayerInput(cosplayerMode) && !cosplayer.trim()) {
      setError("Informe o cosplayer para adicionar ou substituir.");
      return;
    }

    if (cosplayerMode === "skip" && tagsMode === "skip") {
      setError("Escolha ao menos uma alteração ou use um atalho.");
      return;
    }

    startTransition(async () => {
      try {
        const result = await bulkUpdatePhotosMetadataAction({
          photoIds,
          cosplayerMode: cosplayerMode === "skip" ? undefined : cosplayerMode,
          cosplayer: showsCosplayerInput(cosplayerMode) ? cosplayer : undefined,
          tagsMode: tagsMode === "skip" ? undefined : tagsMode,
          tags: showsTagsInput(tagsMode) ? committedTags : undefined
        });

        if (!result.updatedIds.length) {
          setError(
            cosplayerMode === "add"
              ? "Nenhuma foto foi alterada. O modo Adicionar só preenche fotos sem cosplayer real — fotos com -- ou nome já preenchido precisam de Substituir."
              : "Nenhuma foto foi alterada com os critérios informados."
          );
          return;
        }

        onApplied();
        onClose();
      } catch (caughtError) {
        setError(caughtError instanceof Error ? caughtError.message : "Não foi possível aplicar as alterações.");
      }
    });
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-4" data-admin-overlay>
      <button type="button" aria-label="Fechar edição em massa" onClick={onClose} className="absolute inset-0 bg-black/85 sm:bg-black/72 sm:backdrop-blur-sm" />

      <section className="relative flex max-h-[min(92dvh,760px)] w-full max-w-xl flex-col overflow-hidden rounded-t-[1.75rem] border border-white/10 bg-[#101010] shadow-[0_32px_90px_rgba(0,0,0,0.6)] sm:rounded-[1.75rem]">
        <div className="border-b border-white/10 p-5">
          <p className="text-[10px] font-black uppercase tracking-[0.28em] text-[#ff6600]">Edição em massa</p>
          <h2 className="mt-2 font-display text-xl font-black text-white">Aplicar em {photoIds.length} foto(s)</h2>
          <p className="mt-2 text-xs text-white/40">Use um atalho ou personalize cosplayer e tags abaixo.</p>
        </div>

        <div className="overflow-y-auto p-5">
          <div className="space-y-5">
            <PhotoEditPresetFieldset
              preset={preset}
              onChange={(nextPreset) => {
                setPreset(nextPreset);
                setError("");
              }}
            />

            <div className="space-y-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.015] p-4">
              {preset === "dash" ? (
                <div>
                  <p className="text-sm font-semibold text-white">Cosplayer</p>
                  <input
                    type="text"
                    value={PLACEHOLDER_COSPLAYER_NAME}
                    disabled
                    className="orange-focus mt-2 w-full rounded-xl border border-red-400/20 bg-black/30 px-3 py-2.5 text-sm text-red-100/85"
                  />
                  <p className="mt-2 text-[11px] text-white/35">Preenchido automaticamente pelo atalho {PLACEHOLDER_COSPLAYER_NAME}.</p>
                </div>
              ) : (
                <div className={tagsLocked ? "pointer-events-none opacity-45" : ""}>
                  <FieldModeRow
                    fieldLabel="Cosplayer"
                    name="cosplayerMode"
                    value={cosplayerMode}
                    disabled={tagsLocked}
                    onChange={(mode) => {
                      setPreset(null);
                      setCosplayerMode(mode);
                    }}
                  />

                  {showsCosplayerInput(cosplayerMode) && !tagsLocked ? (
                    <CosplayerAutocompleteInput
                      value={cosplayer}
                      onChange={setCosplayer}
                      placeholder="Sayuri ou @sayuri.cos"
                    />
                  ) : null}
                </div>
              )}

              <div className={tagsLocked ? "pointer-events-none opacity-45" : ""}>
                <FieldModeRow
                  fieldLabel="Tags"
                  name="tagsMode"
                  value={tagsMode}
                  disabled={tagsLocked}
                  onChange={(mode) => {
                    if (preset === "grupo") {
                      return;
                    }

                    setTagsMode(mode);
                  }}
                />

                {showsTagsInput(tagsMode) && !tagsLocked ? (
                  <div>
                    <TagAutocompleteInput
                      ref={tagInputRef}
                      tags={tags}
                      onChange={setTags}
                      placeholder={
                        tagsMode === "remove"
                          ? "Tags a remover..."
                          : tagsMode === "replace"
                            ? "Novas tags (substitui as atuais)..."
                            : "Ex.: Ahri, League of Legends"
                      }
                    />
                    <p className="mt-2 text-[11px] text-white/35">
                      {tagsMode === "add"
                        ? "Separe com vírgula. Tags repetidas são ignoradas."
                        : tagsMode === "replace"
                          ? "Substitui todas as tags visíveis pelas informadas."
                          : "Remove só as tags listadas; as demais permanecem."}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          {error ? <p className="mt-4 rounded-xl border border-red-300/20 bg-red-500/10 px-3 py-2 text-sm text-red-100">{error}</p> : null}
        </div>

        <div className="flex flex-col gap-2 border-t border-white/10 p-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-white/10 px-5 py-3 text-sm font-bold text-white/65 transition hover:text-white"
          >
            Cancelar
          </button>
          <button type="button" onClick={handleApply} disabled={isPending} className="neon-button rounded-full px-5 py-3 text-sm disabled:opacity-50">
            {isPending ? "Aplicando..." : "Aplicar"}
          </button>
        </div>
      </section>
    </div>
  );
}
