"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cosplayButtonClass, cosplayIconButtonClass, cosplayInputClass, cosplayPreviewHeroShellClass, cosplayPreviewShellClass } from "./cosplayUi";

function FolderIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M4 8.5V18a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 20 18V9.5A1.5 1.5 0 0 0 18.5 8H12l-1.5-2H5.5A1.5 1.5 0 0 0 4 7.5V8.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type CosplayPreviewSize = "default" | "compact" | "list";

const PREVIEW_CAPS: Record<
  CosplayPreviewSize,
  { maxWidth: number; maxHeight: number; emptyMinWidth: number; emptyMinHeight: number }
> = {
  default: { maxWidth: 320, maxHeight: 144, emptyMinWidth: 220, emptyMinHeight: 96 },
  compact: { maxWidth: 260, maxHeight: 128, emptyMinWidth: 180, emptyMinHeight: 88 },
  list: { maxWidth: 200, maxHeight: 280, emptyMinWidth: 120, emptyMinHeight: 160 }
};

function BusyOverlay({ label }: { label: string }) {
  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/65 px-3 text-center text-sm font-medium leading-snug text-[#ffb7d5]">
      <span className="max-w-[12rem]">{label}</span>
    </div>
  );
}

function CosplayUploadPreviewFrame({
  src,
  size,
  controls,
  busy,
  busyLabel,
  layout
}: {
  src: string;
  size: CosplayPreviewSize;
  controls: boolean;
  busy: boolean;
  busyLabel: string;
  layout: "default" | "hero";
}) {
  if (layout === "hero") {
    return (
      <>
        <CosplayMediaPreview src={src} className="absolute inset-0 h-full w-full object-cover" controls={controls} />
        {busy ? <BusyOverlay label={busyLabel} /> : null}
      </>
    );
  }

  return (
    <div className="relative inline-block max-w-full">
      <CosplayAdaptiveMediaPreview src={src} size={size} controls={controls} hideLoading={busy} />
      {busy ? <BusyOverlay label={busyLabel} /> : null}
    </div>
  );
}

function fitMediaDimensions(naturalWidth: number, naturalHeight: number, maxWidth: number, maxHeight: number) {
  if (naturalWidth <= 0 || naturalHeight <= 0) {
    return { width: Math.min(maxWidth, 200), height: Math.min(maxHeight, 96) };
  }

  const scale = Math.min(maxWidth / naturalWidth, maxHeight / naturalHeight, 1);
  return {
    width: Math.max(1, Math.round(naturalWidth * scale)),
    height: Math.max(1, Math.round(naturalHeight * scale))
  };
}

export function isLikelyImageUrl(url: string) {
  return /\.(png|jpe?g|gif|webp|avif|bmp|svg)(\?|#|$)/i.test(url) || /\/image\//i.test(url);
}

export function isLikelyVideoUrl(url: string) {
  return /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(url) || /\/video\//i.test(url);
}

export function isPreviewableMediaUrl(url: string) {
  return isLikelyImageUrl(url) || isLikelyVideoUrl(url);
}

function isValidHttpUrl(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

type CosplayMediaPreviewProps = {
  src: string;
  alt?: string;
  className?: string;
  videoClassName?: string;
  controls?: boolean;
};

export function CosplayMediaPreview({
  src,
  alt = "",
  className = "h-full w-full object-contain",
  videoClassName,
  controls = false
}: CosplayMediaPreviewProps) {
  if (isLikelyVideoUrl(src)) {
    return (
      <video
        src={src}
        className={videoClassName ?? className}
        controls={controls}
        muted
        playsInline
        preload="metadata"
      />
    );
  }

  return <img src={src} alt={alt} className={className} loading="lazy" decoding="async" />;
}

type CosplayAdaptiveMediaPreviewProps = {
  src: string;
  size?: CosplayPreviewSize;
  controls?: boolean;
  alt?: string;
  className?: string;
  hideLoading?: boolean;
};

/** Prévia que respeita retrato/paisagem, limitada por max-width e max-height. */
export function CosplayAdaptiveMediaPreview({
  src,
  size = "default",
  controls = false,
  alt = "",
  className,
  hideLoading = false
}: CosplayAdaptiveMediaPreviewProps) {
  const caps = PREVIEW_CAPS[size];
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isVideo = isLikelyVideoUrl(src);

  const applyDimensions = (naturalWidth: number, naturalHeight: number) => {
    setDimensions(fitMediaDimensions(naturalWidth, naturalHeight, caps.maxWidth, caps.maxHeight));
  };

  useEffect(() => {
    setDimensions(null);
  }, [src]);

  useEffect(() => {
    if (isVideo) {
      const video = videoRef.current;
      if (video && video.videoWidth > 0) {
        applyDimensions(video.videoWidth, video.videoHeight);
      }
      return;
    }

    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      applyDimensions(img.naturalWidth, img.naturalHeight);
    }
  }, [src, isVideo, caps.maxHeight, caps.maxWidth]);

  const frameStyle = dimensions
    ? { width: dimensions.width, height: dimensions.height }
    : { width: caps.emptyMinWidth, height: caps.emptyMinHeight };

  return (
    <div className={`relative overflow-hidden bg-black/40 ${className ?? ""}`} style={frameStyle}>
      {!dimensions && !hideLoading ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 text-[10px] text-foreground/30">
          Carregando…
        </div>
      ) : null}
      {isVideo ? (
        <video
          ref={videoRef}
          src={src}
          controls={controls}
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-contain"
          onLoadedMetadata={(event) => {
            const video = event.currentTarget;
            applyDimensions(video.videoWidth, video.videoHeight);
          }}
        />
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain"
          onLoad={(event) => {
            const img = event.currentTarget;
            applyDimensions(img.naturalWidth, img.naturalHeight);
          }}
          onError={() => {
            setDimensions({ width: caps.emptyMinWidth, height: caps.emptyMinHeight });
          }}
        />
      )}
    </div>
  );
}

type CosplayImageUploadFieldProps = {
  label: string;
  value: string | null;
  onChange: (url: string | null) => void;
  onUpload: (file: File) => Promise<string>;
  onLinkApply?: (url: string) => void | Promise<void>;
  accept?: string;
  allowLink?: boolean;
  linkPlaceholder?: string;
  emptyHint?: string;
  className?: string;
  resetAfterUpload?: boolean;
  previewSize?: CosplayPreviewSize;
  /** Se false, só pré-visualiza o arquivo e chama onFileReady — upload fica a cargo do pai. */
  autoUpload?: boolean;
  onFileReady?: (file: File) => void;
  /** Capa full-width — ações abaixo da prévia, sem overlay em estado vazio. */
  layout?: "default" | "hero";
};

export function CosplayImageUploadField({
  label,
  value,
  onChange,
  onUpload,
  onLinkApply,
  accept = "image/*",
  allowLink = true,
  linkPlaceholder = "Cole o link da imagem ou vídeo",
  emptyHint = "Envie um arquivo ou use um link abaixo",
  className,
  resetAfterUpload = false,
  previewSize = "default",
  autoUpload = true,
  onFileReady,
  layout = "default",
}: CosplayImageUploadFieldProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [localPreviewKind, setLocalPreviewKind] = useState<"image" | "video" | null>(null);
  const [linkDraft, setLinkDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [applyingLink, setApplyingLink] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmedLinkDraft = linkDraft.trim();
  const previewUrl = localPreview || value || trimmedLinkDraft || null;
  const acceptsVideo = accept.includes("video");

  useEffect(() => {
    return () => {
      if (localPreview) URL.revokeObjectURL(localPreview);
    };
  }, [localPreview]);

  function clearPreview() {
    setLocalPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setLocalPreviewKind(null);
  }

  async function handleFile(file: File) {
    clearPreview();
    setLinkDraft("");
    const blobUrl = URL.createObjectURL(file);
    setLocalPreview(blobUrl);
    setLocalPreviewKind(file.type.startsWith("video/") ? "video" : "image");
    setError(null);

    if (!autoUpload) {
      onFileReady?.(file);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setUploading(true);

    try {
      const url = await onUpload(file);

      if (resetAfterUpload) {
        clearPreview();
        onChange(null);
        if (inputRef.current) inputRef.current.value = "";
      } else {
        onChange(url);
        clearPreview();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha no upload.");
    } finally {
      setUploading(false);
    }
  }

  async function handleApplyLink() {
    const url = trimmedLinkDraft;

    if (!url) {
      setError("Cole um link válido.");
      return;
    }

    if (!isValidHttpUrl(url)) {
      setError("Use um link começando com http:// ou https://");
      return;
    }

    if (!acceptsVideo && isLikelyVideoUrl(url)) {
      setError("Este campo aceita apenas imagens.");
      return;
    }

    setApplyingLink(true);
    setError(null);

    try {
      if (onLinkApply) {
        await onLinkApply(url);
      } else {
        onChange(url);
      }

      if (autoUpload && resetAfterUpload) {
        onChange(null);
        setLinkDraft("");
        clearPreview();
        if (inputRef.current) inputRef.current.value = "";
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível usar este link.");
    } finally {
      setApplyingLink(false);
    }
  }

  function handleRemove() {
    clearPreview();
    setLinkDraft("");
    onChange(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  const previewIsVideo = localPreview
    ? localPreviewKind === "video"
    : Boolean(previewUrl && isLikelyVideoUrl(previewUrl));
  const busy = uploading || applyingLink;
  const emptyFrame = PREVIEW_CAPS[previewSize];
  const isHeroLayout = layout === "hero";
  const shellClass = isHeroLayout ? cosplayPreviewHeroShellClass : cosplayPreviewShellClass;
  const filePickerLabel = previewUrl && value ? "Trocar arquivo" : "Enviar do computador";

  const fileInputButton = (
    <label
      htmlFor={inputId}
      className={`${cosplayIconButtonClass} cursor-pointer ${busy ? "pointer-events-none opacity-50" : ""}`}
      title={filePickerLabel}
      aria-label={filePickerLabel}
    >
      <FolderIcon />
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        className="hidden"
        disabled={busy}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />
    </label>
  );

  return (
    <div className={className}>
      <span className="mb-1 block text-sm text-foreground/55">{label}</span>
      <div className={shellClass}>
        {previewUrl ? (
          <CosplayUploadPreviewFrame
            src={previewUrl}
            size={previewSize}
            controls={previewIsVideo}
            busy={busy}
            busyLabel={uploading ? "Enviando..." : "Aplicando link..."}
            layout={isHeroLayout ? "hero" : "default"}
          />
        ) : (
          <div
            className={`flex items-center justify-center px-4 text-center text-xs leading-relaxed text-foreground/40 ${
              isHeroLayout ? "absolute inset-0" : ""
            }`}
            style={isHeroLayout ? undefined : { width: emptyFrame.emptyMinWidth, height: emptyFrame.emptyMinHeight }}
          >
            {emptyHint}
          </div>
        )}
      </div>

      {allowLink ? (
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            className={`${cosplayInputClass} min-w-0 flex-1`}
            placeholder={linkPlaceholder}
            value={linkDraft}
            onChange={(event) => {
              setLinkDraft(event.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void handleApplyLink();
              }
            }}
          />
          {fileInputButton}
          <button
            type="button"
            className={`${cosplayButtonClass} w-full sm:w-auto`}
            disabled={busy || !trimmedLinkDraft}
            onClick={() => void handleApplyLink()}
          >
            Usar link
          </button>
          {value && !busy && !resetAfterUpload ? (
            <button type="button" className={`${cosplayButtonClass} w-full sm:w-auto`} onClick={handleRemove}>
              Remover
            </button>
          ) : null}
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {fileInputButton}
          {value && !busy && !resetAfterUpload ? (
            <button type="button" className={cosplayButtonClass} onClick={handleRemove}>
              Remover
            </button>
          ) : null}
        </div>
      )}

      {error ? <p className="mt-1.5 text-xs text-error">{error}</p> : null}
    </div>
  );
}

type CosplayUrlImagePreviewProps = {
  url: string;
  label?: string;
  className?: string;
};

export function CosplayUrlImagePreview({ url, label = "Prévia do link", className }: CosplayUrlImagePreviewProps) {
  if (!url.trim() || !isPreviewableMediaUrl(url)) {
    return null;
  }

  return (
    <div className={className}>
      <span className="mb-1 block text-xs text-foreground/45">{label}</span>
      <div className={cosplayPreviewShellClass}>
        <CosplayAdaptiveMediaPreview src={url.trim()} size="compact" controls={isLikelyVideoUrl(url)} />
      </div>
    </div>
  );
}
