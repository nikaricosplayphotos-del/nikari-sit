"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  AVATAR_ZOOM_MAX,
  AVATAR_ZOOM_MIN,
  clampAvatarCrop,
  clampAvatarZoom,
  getAvatarImageStyle,
  normalizeAvatarCrop,
  type UserAvatarCrop
} from "@/lib/users/avatar";
import { getPhotoPreviewUrl } from "@/lib/photos/urls";
import { clearUserAvatarAction, updateUserAvatarAction, updateUserCustomAvatarAction } from "@/services/authActions";
import type { UserAvatarPhotoOption } from "@/lib/users/avatarPhoto";

type EditorVariant = "default" | "spirit-blossom" | "abyssal-tide";

const defaultStyles = {
  overlay: "bg-black/70 backdrop-blur-[2px]",
  panel:
    "max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[1.35rem] border border-foreground/10 bg-surface-panel p-5 shadow-2xl sm:rounded-[1.35rem] sm:p-6",
  eyebrow: "font-display text-[10px] font-black uppercase tracking-[0.28em] text-accent",
  title: "mt-1 font-display text-lg font-black uppercase tracking-[0.08em] text-foreground sm:text-xl",
  hint: "mt-2 text-xs leading-relaxed text-foreground/50",
  close:
    "rounded-full border border-foreground/12 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground/45 hover:text-foreground/75",
  previewShell: "mt-5 flex flex-col items-center gap-4 rounded-2xl border border-foreground/10 bg-surface-panel/40 p-4",
  emptyShell:
    "mt-5 rounded-2xl border border-foreground/10 bg-surface-panel/40 px-4 py-6 text-center text-sm text-foreground/50",
  cropRing: "relative h-36 w-36 touch-none overflow-hidden rounded-full border-2 border-accent/35 bg-accent/10 shadow-inner",
  cropHint: "text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/40",
  label: "w-full text-[10px] font-black uppercase tracking-[0.14em] text-foreground/45",
  range:
    "mt-1 w-full rounded-xl border border-foreground/12 bg-surface-panel/60 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-accent/40",
  albumLabel: "text-[10px] font-black uppercase tracking-[0.14em] text-foreground/45",
  thumbDefault: "border-foreground/10 hover:border-accent/35",
  thumbSelected: "border-accent ring-2 ring-accent/40",
  thumbEmpty: "text-[10px] text-foreground/35",
  button:
    "rounded-xl border border-foreground/12 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/70 transition hover:border-accent/35 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
} as const;

const spiritStyles = {
  overlay: "bg-[#120812]/78 backdrop-blur-md",
  panel:
    "max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[1.35rem] border border-[#ffb7d5]/28 bg-[linear-gradient(165deg,rgba(45,16,48,0.98)_0%,rgba(59,21,72,0.96)_45%,rgba(37,16,52,0.98)_100%)] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.55),0_0_40px_rgba(244,114,182,0.14)] sm:rounded-[1.35rem] sm:p-6",
  eyebrow: "font-display text-[10px] font-black uppercase tracking-[0.32em] text-[#ffb7d5]",
  title:
    "mt-1 font-display text-lg font-black uppercase tracking-[0.1em] text-white sm:text-xl [text-shadow:0_2px_8px_rgba(0,0,0,0.45)]",
  hint: "mt-2 text-xs leading-relaxed text-white/50",
  close:
    "rounded-full border border-[#ffb7d5]/30 bg-[#ffb7d5]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#ffd6e7] transition hover:border-[#ffb7d5]/50 hover:bg-[#ffb7d5]/18",
  previewShell:
    "mt-5 flex flex-col items-center gap-4 rounded-2xl border border-[#ffb7d5]/20 bg-black/20 p-4",
  emptyShell:
    "mt-5 rounded-2xl border border-[#ffb7d5]/20 bg-black/20 px-4 py-6 text-center text-sm text-white/50",
  cropRing:
    "relative h-36 w-36 touch-none overflow-hidden rounded-full border-2 border-[#ffb7d5]/45 bg-[#ffb7d5]/10 shadow-[0_0_28px_rgba(244,114,182,0.22)]",
  cropHint: "text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffb7d5]/65",
  label: "w-full text-[10px] font-black uppercase tracking-[0.14em] text-[#ffb7d5]/65",
  range:
    "mt-1 w-full rounded-xl border border-[#ffb7d5]/20 bg-[#1a0f18]/70 px-3 py-2.5 text-sm text-white outline-none transition accent-[#ffb7d5] focus:border-[#ffb7d5]/45",
  albumLabel: "text-[10px] font-black uppercase tracking-[0.14em] text-[#ffb7d5]/65",
  thumbDefault: "border-[#ffb7d5]/18 hover:border-[#ffb7d5]/40",
  thumbSelected: "border-[#ffb7d5] ring-2 ring-[#ffb7d5]/35",
  thumbEmpty: "text-[10px] text-white/35",
  button:
    "rounded-xl border border-[#ffb7d5]/35 bg-[#ffb7d5]/12 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffb7d5] transition hover:border-[#ffb7d5]/55 hover:bg-[#ffb7d5]/22 disabled:cursor-not-allowed disabled:opacity-40"
} as const;

type AvatarEditorStyles = typeof defaultStyles | typeof spiritStyles;

function Feedback({ message, tone }: { message: string; tone: "success" | "error" }) {
  const toneClass =
    tone === "success"
      ? "border-success/25 bg-success/10 text-success"
      : "border-error/25 bg-error/10 text-error";

  return (
    <p className={`rounded-xl border px-3 py-2 text-xs leading-relaxed ${toneClass}`} role="status">
      {message}
    </p>
  );
}

type AvatarCropPreviewProps = {
  src: string;
  crop: UserAvatarCrop;
  onCropChange: (crop: UserAvatarCrop) => void;
  styles: AvatarEditorStyles;
};

function AvatarCropPreview({ src, crop, onCropChange, styles }: AvatarCropPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    draggingRef.current = true;
    lastPointerRef.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current || !containerRef.current) {
      return;
    }

    const rect = containerRef.current.getBoundingClientRect();
    const dx = event.clientX - lastPointerRef.current.x;
    const dy = event.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: event.clientX, y: event.clientY };
    const sensitivity = 1.4 / Math.max(rect.width, rect.height);

    onCropChange({
      cropX: clampAvatarCrop(crop.cropX - dx * sensitivity),
      cropY: clampAvatarCrop(crop.cropY - dy * sensitivity),
      zoom: crop.zoom
    });
  }

  function stopDragging(event: React.PointerEvent<HTMLDivElement>) {
    draggingRef.current = false;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        ref={containerRef}
        className={styles.cropRing}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
      >
        <img
          src={src}
          alt=""
          className="absolute inset-0 h-full w-full max-w-none select-none object-cover"
          style={getAvatarImageStyle(crop)}
          draggable={false}
        />
      </div>
      <p className={styles.cropHint}>Arraste para reposicionar</p>
    </div>
  );
}

type UserAvatarEditorProps = {
  open: boolean;
  onClose: () => void;
  photos: UserAvatarPhotoOption[];
  initialPhotoId: string | null;
  initialCrop: UserAvatarCrop;
  initialCustomImageUrl?: string | null;
  initialPreviewUrl?: string | null;
  mode?: "album" | "upload";
  variant?: EditorVariant;
};

export function UserAvatarEditor({
  open,
  onClose,
  photos,
  initialPhotoId,
  initialCrop,
  initialCustomImageUrl = null,
  initialPreviewUrl = null,
  mode = "album",
  variant = "default"
}: UserAvatarEditorProps) {
  const router = useRouter();
  const isUploadMode = mode === "upload";
  const [selectedPhotoId, setSelectedPhotoId] = useState(initialPhotoId);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(initialCustomImageUrl);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [crop, setCrop] = useState(initialCrop);
  const [clearError, setClearError] = useState<string | null>(null);
  const [saveState, saveAction, isSavePending] = useActionState(updateUserAvatarAction, {});
  const [customSaveState, customSaveAction, isCustomSavePending] = useActionState(updateUserCustomAvatarAction, {});
  const [isClearPending, startClear] = useTransition();
  const saveWasPendingRef = useRef(false);
  const styles: AvatarEditorStyles = variant === "spirit-blossom" ? spiritStyles : defaultStyles;
  const activeSaveState = isUploadMode ? customSaveState : saveState;
  const isPending = isUploadMode ? isCustomSavePending : isSavePending;

  const selectedPhoto = photos.find((photo) => photo.id === selectedPhotoId) ?? null;
  const albumPreviewSrc = selectedPhoto ? getPhotoPreviewUrl(selectedPhoto) : "";
  const fallbackAlbumPreview =
    !albumPreviewSrc && selectedPhotoId && selectedPhotoId === initialPhotoId ? initialPreviewUrl ?? "" : "";
  const previewSrc = isUploadMode ? uploadedUrl ?? "" : albumPreviewSrc || fallbackAlbumPreview;

  useEffect(() => {
    if (!open) {
      saveWasPendingRef.current = false;
      return;
    }

    setSelectedPhotoId(initialPhotoId);
    setUploadedUrl(initialCustomImageUrl);
    setCrop(normalizeAvatarCrop(initialCrop));
    setUploadError(null);
    setClearError(null);
  }, [open, initialPhotoId, initialCustomImageUrl, initialCrop.cropX, initialCrop.cropY, initialCrop.zoom]);

  useEffect(() => {
    if (!open) {
      return;
    }

    if (isPending) {
      saveWasPendingRef.current = true;
      return;
    }

    if (saveWasPendingRef.current && activeSaveState.success) {
      saveWasPendingRef.current = false;
      router.refresh();
      onClose();
    }
  }, [activeSaveState.success, isPending, onClose, open, router]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  async function handleUploadFile(file: File) {
    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/users/avatar", {
        method: "POST",
        body: formData,
        credentials: "same-origin"
      });
      const payload = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !payload.url) {
        setUploadError(payload.error ?? "Não foi possível enviar a imagem.");
        return;
      }

      setUploadedUrl(payload.url);
      setCrop(normalizeAvatarCrop(null));
    } catch {
      setUploadError("Não foi possível enviar a imagem.");
    } finally {
      setIsUploading(false);
    }
  }

  function handleSelectPhoto(photoId: string) {
    setSelectedPhotoId(photoId);

    if (photoId !== initialPhotoId) {
      setCrop(normalizeAvatarCrop(null));
    }
  }

  function handleClear() {
    setClearError(null);
    startClear(async () => {
      const result = await clearUserAvatarAction();

      if (result.error) {
        setClearError(result.error);
        return;
      }

      router.refresh();
      onClose();
    });
  }

  if (!open) {
    return null;
  }

  const modal =
    typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[500] flex items-end justify-center p-0 sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="avatar-editor-title"
          >
            <button
              type="button"
              className={`absolute inset-0 ${styles.overlay}`}
              aria-label="Fechar editor de foto"
              onClick={onClose}
            />

            <div className={`relative z-[1] ${styles.panel}`}>
              {variant === "spirit-blossom" ? (
                <div
                  className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#ffb7d5]/45 to-transparent"
                  aria-hidden
                />
              ) : null}

              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className={styles.eyebrow}>
                    {variant === "spirit-blossom" ? "Perfil · Spirit Blossom" : "Perfil"}
                  </p>
                  <h2 id="avatar-editor-title" className={styles.title}>
                    Foto de perfil
                  </h2>
                  <p className={styles.hint}>
                    {isUploadMode
                      ? "Envie uma imagem do seu computador. Arraste e use o zoom para encaixar no círculo."
                      : "Escolha uma foto do álbum do cosplayer vinculado. Arraste e use o zoom para encaixar no círculo."}
                  </p>
                </div>
                <button type="button" onClick={onClose} className={styles.close}>
                  Fechar
                </button>
              </div>

              {previewSrc ? (
                <div className={styles.previewShell}>
                  <AvatarCropPreview src={previewSrc} crop={crop} onCropChange={setCrop} styles={styles} />

                  <label className={styles.label}>
                    Zoom
                    <input
                      type="range"
                      min={AVATAR_ZOOM_MIN}
                      max={AVATAR_ZOOM_MAX}
                      step={0.05}
                      value={crop.zoom}
                      onChange={(event) =>
                        setCrop((current) => ({
                          ...current,
                          zoom: clampAvatarZoom(Number(event.target.value))
                        }))
                      }
                      className={styles.range}
                    />
                  </label>
                </div>
              ) : (
                <p className={styles.emptyShell}>
                  {isUploadMode ? "Envie uma imagem abaixo para começar." : "Selecione uma foto do álbum abaixo."}
                </p>
              )}

              {isUploadMode ? (
                <div className="mt-5">
                  <label className={`${styles.label} block`}>
                    Imagem do computador
                    <input
                      key={open ? "avatar-upload-open" : "avatar-upload-closed"}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isUploading}
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) {
                          void handleUploadFile(file);
                        }
                      }}
                      className="mt-2 block w-full text-sm text-foreground/70 file:mr-3 file:rounded-lg file:border file:border-foreground/12 file:bg-foreground/[0.04] file:px-3 file:py-2 file:text-xs file:font-bold file:uppercase file:tracking-[0.12em] file:text-foreground/75"
                    />
                  </label>
                  {isUploading ? <p className="mt-2 text-xs text-foreground/45">Enviando imagem...</p> : null}
                  {uploadError ? (
                    <div className="mt-3">
                      <Feedback message={uploadError} tone="error" />
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="mt-5">
                  <p className={styles.albumLabel}>Álbum do cosplayer</p>
                  <div className="mt-3 grid max-h-52 grid-cols-4 gap-2 overflow-y-auto sm:grid-cols-5">
                    {photos.map((photo) => {
                      const thumb = getPhotoPreviewUrl(photo);
                      const isSelected = photo.id === selectedPhotoId;

                      return (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => handleSelectPhoto(photo.id)}
                          className={`relative aspect-square overflow-hidden rounded-xl border transition ${
                            isSelected ? styles.thumbSelected : styles.thumbDefault
                          }`}
                          aria-pressed={isSelected}
                          aria-label={photo.title || "Foto do álbum"}
                        >
                          {thumb ? (
                            <img src={thumb} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                          ) : (
                            <span className={`flex h-full items-center justify-center ${styles.thumbEmpty}`}>—</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeSaveState.error ? (
                <div className="mt-4">
                  <Feedback message={activeSaveState.error} tone="error" />
                </div>
              ) : null}
              {clearError ? (
                <div className="mt-4">
                  <Feedback message={clearError} tone="error" />
                </div>
              ) : null}

              <div className="mt-5 flex flex-wrap gap-2">
                {isUploadMode ? (
                  <form action={customSaveAction} className="contents">
                    <input type="hidden" name="avatarImageUrl" value={uploadedUrl ?? ""} />
                    <input type="hidden" name="cropX" value={crop.cropX} />
                    <input type="hidden" name="cropY" value={crop.cropY} />
                    <input type="hidden" name="zoom" value={crop.zoom} />
                    <button type="submit" disabled={isPending || !uploadedUrl || !previewSrc} className={styles.button}>
                      {isPending ? "Salvando..." : "Salvar foto"}
                    </button>
                  </form>
                ) : (
                  <form action={saveAction} className="contents">
                    <input type="hidden" name="photoId" value={selectedPhotoId ?? ""} />
                    <input type="hidden" name="cropX" value={crop.cropX} />
                    <input type="hidden" name="cropY" value={crop.cropY} />
                    <input type="hidden" name="zoom" value={crop.zoom} />
                    <button type="submit" disabled={isPending || !selectedPhotoId || !previewSrc} className={styles.button}>
                      {isPending ? "Salvando..." : "Salvar foto"}
                    </button>
                  </form>
                )}

                {initialPhotoId || initialCustomImageUrl ? (
                  <button type="button" onClick={handleClear} disabled={isClearPending} className={styles.button}>
                    {isClearPending ? "Removendo..." : "Remover foto"}
                  </button>
                ) : null}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return modal;
}
