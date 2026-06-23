"use client";

import { useEffect, useRef } from "react";
import { isLikelyVideoUrl } from "../CosplayImageUpload";
import { cosplayPreviewShellClass } from "../cosplayUi";

export type PendingReferenceImage = {
  id: string;
  file: File;
  previewUrl: string;
};

type CosplayReferenceImageSlotsProps = {
  slots: PendingReferenceImage[];
  onChange: (slots: PendingReferenceImage[]) => void;
  maxSlots: number;
  disabled?: boolean;
  accept?: string;
};

export function CosplayReferenceImageSlots({
  slots,
  onChange,
  maxSlots,
  disabled = false,
  accept = "image/*"
}: CosplayReferenceImageSlotsProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const slotsRef = useRef(slots);

  slotsRef.current = slots;

  useEffect(() => {
    return () => {
      slotsRef.current.forEach((slot) => URL.revokeObjectURL(slot.previewUrl));
    };
  }, []);

  const canAddMore = slots.length < maxSlots;

  function pickFile() {
    if (disabled || !canAddMore) return;
    inputRef.current?.click();
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    event.currentTarget.value = "";
    if (!selected.length || !canAddMore) return;

    const room = maxSlots - slots.length;
    const nextFiles = selected.slice(0, room);

    onChange([
      ...slots,
      ...nextFiles.map((file) => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file)
      }))
    ]);
  }

  function removeSlot(id: string) {
    const slot = slots.find((item) => item.id === id);
    if (slot) URL.revokeObjectURL(slot.previewUrl);
    onChange(slots.filter((item) => item.id !== id));
  }

  return (
    <div className="mt-3">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="text-sm text-foreground/55">Imagens</span>
        {maxSlots < Infinity ? (
          <span className="text-[10px] text-foreground/35">
            {slots.length}/{maxSlots} neste lote
          </span>
        ) : null}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {slots.map((slot) => (
          <div
            key={slot.id}
            className={`relative h-[5.5rem] w-[5.5rem] shrink-0 overflow-hidden ${cosplayPreviewShellClass}`}
          >
            {isLikelyVideoUrl(slot.file.name) || slot.file.type.startsWith("video/") ? (
              <video src={slot.previewUrl} className="h-full w-full object-cover" muted playsInline preload="metadata" />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={slot.previewUrl} alt="" className="h-full w-full object-cover" />
            )}
            <button
              type="button"
              aria-label="Remover imagem"
              disabled={disabled}
              onClick={() => removeSlot(slot.id)}
              className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-md border border-foreground/15 bg-black/75 text-xs text-foreground/70 transition hover:border-error/50 hover:text-red-300"
            >
              ×
            </button>
          </div>
        ))}

        {canAddMore ? (
          <button
            type="button"
            disabled={disabled}
            onClick={pickFile}
            className="flex h-[5.5rem] w-[5.5rem] shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-foreground/15 bg-black/10 px-2 text-center transition hover:border-[#ffb7d5]/35 hover:bg-[#ffb7d5]/5 disabled:opacity-50"
          >
            <span className="text-xl leading-none text-[#ffb7d5]/70">+</span>
            <span className="text-[10px] leading-tight text-foreground/40">Clique · várias de uma vez</span>
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple
        className="hidden"
        disabled={disabled}
        onChange={handleFileChange}
      />
    </div>
  );
}
