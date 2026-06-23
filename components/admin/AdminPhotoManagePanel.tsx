"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { StarIcon, TagIcon, TrashIcon, UsersIcon } from "@/components/admin/AdminIcons";
import { CosplayerAutocompleteInput } from "@/components/admin/CosplayerAutocompleteInput";
import { detectPhotoEditPreset, PhotoEditPresetFieldset } from "@/components/admin/PhotoEditPresetFieldset";
import { TagAutocompleteInput, type TagAutocompleteInputHandle } from "@/components/admin/TagAutocompleteInput";
import { ensureGroupTag, GROUP_COSPLAYER_NAME, GROUP_TAG, PLACEHOLDER_COSPLAYER_NAME } from "@/lib/photos/groupPhoto";
import { visiblePhotoTags } from "@/lib/photos/fileNameTag";
import type { Photo, PhotoEditPreset } from "@/lib/types";
import { updatePhotoMetadataAction } from "@/services/adminActions";

type AdminPhotoManagePanelProps = {
  photo: Photo;
  isCover?: boolean;
  isCoverPending?: boolean;
  showCoverAction?: boolean;
  onSetCover?: () => void;
  onDelete?: () => void;
  onUpdated?: (photo: Photo) => void;
  onClose?: () => void;
  compact?: boolean;
};

export function AdminPhotoManagePanel({
  photo,
  isCover = false,
  isCoverPending = false,
  showCoverAction = true,
  onSetCover,
  onDelete,
  onUpdated,
  onClose,
  compact = false
}: AdminPhotoManagePanelProps) {
  const [editPreset, setEditPreset] = useState<PhotoEditPreset | null>(() => detectPhotoEditPreset(photo.cosplayer));
  const [cosplayer, setCosplayer] = useState(photo.cosplayer);
  const [tags, setTags] = useState(() => visiblePhotoTags(photo.tags));
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isPending, startTransition] = useTransition();
  const cosplayerRef = useRef(cosplayer);
  const tagsRef = useRef(tags);
  const tagInputRef = useRef<TagAutocompleteInputHandle>(null);

  cosplayerRef.current = cosplayer;
  tagsRef.current = tags;

  const serverCosplayer = photo.cosplayer;
  const serverTagsKey = visiblePhotoTags(photo.tags).join("\u0000");
  const cosplayerLocked = editPreset === "grupo" || editPreset === "dash";

  useEffect(() => {
    setEditPreset(detectPhotoEditPreset(serverCosplayer));
    setCosplayer(serverCosplayer);
    setTags(visiblePhotoTags(photo.tags));
    setError("");
    setSuccess("");
  }, [photo.id, serverCosplayer, serverTagsKey]);

  function handlePresetChange(nextPreset: PhotoEditPreset | null) {
    setEditPreset(nextPreset);

    if (nextPreset === "grupo") {
      setCosplayer(GROUP_COSPLAYER_NAME);
      setTags((current) => ensureGroupTag(current));
      return;
    }

    if (nextPreset === "dash") {
      setCosplayer(PLACEHOLDER_COSPLAYER_NAME);
    }
  }

  function handleSave() {
    setError("");
    setSuccess("");

    startTransition(async () => {
      try {
        const committedTags = tagInputRef.current?.commitPending() ?? tagsRef.current;
        tagsRef.current = committedTags;
        setTags(committedTags);

        let nextCosplayer = cosplayerRef.current;
        let nextTags = committedTags;

        if (editPreset === "grupo") {
          nextCosplayer = GROUP_COSPLAYER_NAME;
          nextTags = ensureGroupTag(committedTags);
        } else if (editPreset === "dash") {
          nextCosplayer = PLACEHOLDER_COSPLAYER_NAME;
        }

        const updated = await updatePhotoMetadataAction(photo.id, {
          cosplayer: nextCosplayer,
          tags: nextTags
        });
        onUpdated?.(updated);
        setEditPreset(detectPhotoEditPreset(updated.cosplayer));
        setCosplayer(updated.cosplayer);
        setTags(visiblePhotoTags(updated.tags));
        setSuccess("Salvo com sucesso.");
      } catch (caughtError) {
        setError(caughtError instanceof Error ? caughtError.message : "Não foi possível salvar.");
      }
    });
  }

  const fieldShell = compact
    ? "rounded-xl border border-foreground/[0.07] bg-foreground/[0.03] p-2.5"
    : "rounded-2xl border border-foreground/[0.08] bg-foreground/[0.03] p-3.5";

  const labelClass = compact
    ? "flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-foreground/45"
    : "flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/45";

  const iconClass = compact ? "h-3 w-3 text-[var(--accent-bright)]" : "h-3.5 w-3.5 text-[var(--accent-bright)]";

  const actionBtn =
    "inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-[11px] font-semibold transition disabled:opacity-45";

  return (
    <div className={`flex flex-col ${compact ? "gap-2.5" : "gap-4"}`}>
      <PhotoEditPresetFieldset preset={editPreset} onChange={handlePresetChange} compact={compact} />

      <div className={`grid ${compact ? "gap-2" : "gap-3"}`}>
        <div className={`${fieldShell} ${editPreset === "grupo" ? "opacity-45" : ""}`}>
          <label className={labelClass}>
            <UsersIcon className={iconClass} />
            Cosplayer
          </label>
          <CosplayerAutocompleteInput
            value={cosplayer}
            onChange={(value) => {
              setEditPreset(null);
              setCosplayer(value);
            }}
            placeholder={`Sayuri, @sayuri.cos ou ${GROUP_COSPLAYER_NAME}`}
            disabled={isPending || cosplayerLocked}
            compact={compact}
          />
          {editPreset === "dash" ? (
            <p className="mt-1.5 text-[10px] leading-relaxed text-error/55">
              Cosplayer fixo em <span className="text-error/80">{PLACEHOLDER_COSPLAYER_NAME}</span> — preencha as tags abaixo.
            </p>
          ) : editPreset === "grupo" ? (
            <p className="mt-1.5 text-[10px] leading-relaxed text-foreground/28">
              Cosplayer e tag <span className="text-foreground/45">{GROUP_TAG}</span> preenchidos pelo atalho Grupo.
            </p>
          ) : (
            <p className="mt-1.5 text-[10px] leading-relaxed text-foreground/28">
              Foto em grupo: cosplayer <span className="text-foreground/45">{GROUP_COSPLAYER_NAME}</span> + tag{" "}
              <span className="text-foreground/45">Grupo</span> + contexto (ex.: Lol, Ccxp-2025).
            </p>
          )}
        </div>

        <div className={`${fieldShell} ${editPreset === "grupo" ? "pointer-events-none opacity-45" : ""}`}>
          <p className={labelClass}>
            <TagIcon className={iconClass} />
            Tags
          </p>
          <div className={compact ? "mt-1.5" : "mt-2"}>
            <TagAutocompleteInput
              ref={tagInputRef}
              tags={tags}
              onChange={setTags}
              disabled={isPending || editPreset === "grupo"}
              compact={compact}
              suggestUpward={compact}
            />
          </div>
        </div>
      </div>

      {error ? (
        <p className="rounded-xl border border-error/20 bg-error/10 px-3 py-2 text-xs text-error">{error}</p>
      ) : null}
      {success ? (
        <p className="rounded-xl border border-success/20 bg-success/10 px-3 py-2 text-xs text-success">{success}</p>
      ) : null}

      <div className={`border-t border-foreground/[0.06] ${compact ? "space-y-2 pt-2.5" : "space-y-2.5 pt-3"}`}>
        <button
          type="button"
          onClick={handleSave}
          disabled={isPending}
          className={`neon-button w-full font-bold disabled:opacity-50 ${compact ? "rounded-xl py-2 text-[11px]" : "rounded-xl py-2.5 text-xs"}`}
        >
          {isPending ? "Salvando..." : "Salvar alterações"}
        </button>

        {(showCoverAction && onSetCover) || onDelete ? (
          <div className="grid grid-cols-2 gap-2">
            {showCoverAction && onSetCover ? (
              <button
                type="button"
                onClick={onSetCover}
                disabled={isCoverPending || isCover}
                className={`${actionBtn} border-foreground/10 bg-foreground/[0.03] text-foreground/70 hover:border-accent/35 hover:bg-accent/10 hover:text-[var(--accent-bright)]`}
              >
                <StarIcon className="h-3.5 w-3.5 shrink-0" />
                {isCover ? "Capa atual" : isCoverPending ? "Definindo..." : "Usar capa"}
              </button>
            ) : null}

            {onDelete ? (
              <button
                type="button"
                onClick={onDelete}
                className={`${actionBtn} border-error/20 bg-error/10 text-error hover:bg-error/20 ${!(showCoverAction && onSetCover) ? "col-span-2" : ""}`}
              >
                <TrashIcon className="h-3.5 w-3.5 shrink-0" />
                Excluir
              </button>
            ) : null}
          </div>
        ) : null}

        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className={`${actionBtn} w-full border-foreground/10 text-foreground/50 hover:border-foreground/20 hover:text-foreground`}
          >
            Fechar
          </button>
        ) : null}
      </div>
    </div>
  );
}
