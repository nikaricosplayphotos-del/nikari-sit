"use client";

import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { DEFAULT_PIN_COLOR, formatPinNumber, groupStudyPinsByImage } from "@/lib/cosplay/visualStudy";
import type { CosplayAnnotationStroke, CosplayComparisonImage } from "@/lib/cosplay/types";

type VisualStudyPinsSidebarProps = {
  open: boolean;
  onToggle: () => void;
  annotations: CosplayAnnotationStroke[];
  images: CosplayComparisonImage[];
  activePinId: string | null;
  onLocatePin: (strokeId: string, imageId: string) => void;
};

export function VisualStudyPinsSidebar({
  open,
  onToggle,
  annotations,
  images,
  activePinId,
  onLocatePin
}: VisualStudyPinsSidebarProps) {
  const groups = groupStudyPinsByImage(annotations, images);
  const totalPins = groups.reduce((count, group) => count + group.pins.length, 0);

  return (
    <aside
      className={`relative shrink-0 border-l border-foreground/8 bg-[color-mix(in_srgb,var(--surface-elevated)_95%,transparent)] transition-[width] duration-200 max-lg:fixed max-lg:inset-y-0 max-lg:right-0 max-lg:z-[40] max-lg:shadow-2xl ${
        open ? "w-64 max-lg:w-[min(18rem,88vw)]" : "w-10 max-lg:w-0 max-lg:border-0 max-lg:overflow-hidden"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={open ? "Recolher pins" : "Expandir pins"}
        className="absolute -left-3 top-4 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-foreground/15 bg-surface-elevated text-foreground/60 shadow-md hover:text-foreground/90 max-lg:left-auto max-lg:right-3 max-lg:top-3 max-lg:h-10 max-lg:w-10 max-lg:translate-x-0"
      >
        {open ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
      </button>

      {open ? (
        <div className="flex h-full min-h-0 flex-col p-3 pt-4">
          <div className="mb-3 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#ffb7d5]" strokeWidth={1.75} />
            <h2 className="text-xs font-semibold text-foreground/85">Pins ({totalPins})</h2>
          </div>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-0.5">
            {totalPins === 0 ? (
              <p className="rounded-lg border border-dashed border-foreground/10 px-2 py-3 text-[11px] text-foreground/35">
                Nenhum pin ainda. Use a ferramenta Pin na referência ativa.
              </p>
            ) : (
              groups.map((group) => {
                if (group.pins.length === 0) return null;

                return (
                  <section key={group.image.id}>
                    <h3 className="mb-1.5 truncate px-0.5 text-[10px] font-semibold uppercase tracking-wide text-foreground/45">
                      {group.imageLabel}
                    </h3>
                    <div className="space-y-1">
                      {group.pins.map((stroke) => {
                        const preview = stroke.note?.trim() || stroke.text?.trim() || "Sem texto";
                        const isActive = activePinId === stroke.id;
                        const pinColor = stroke.color || DEFAULT_PIN_COLOR;

                        return (
                          <button
                            key={stroke.id}
                            type="button"
                            onClick={() => onLocatePin(stroke.id, group.image.id)}
                            className={`w-full rounded-lg border px-2 py-1.5 text-left transition ${
                              isActive
                                ? "border-[#ffb7d5]/50 bg-[#ffb7d5]/12"
                                : "border-foreground/8 bg-foreground/[0.02] hover:border-foreground/15 hover:bg-foreground/[0.05]"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span
                                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[7px] font-bold text-white"
                                style={{ backgroundColor: pinColor }}
                              >
                                {formatPinNumber(stroke.pinNumber ?? 1)}
                              </span>
                              <span className="truncate text-[10px] font-medium text-foreground/65">
                                Pin {formatPinNumber(stroke.pinNumber ?? 1)}
                              </span>
                            </div>
                            <p className="mt-0.5 line-clamp-2 pl-6 text-[9px] leading-snug text-foreground/40">
                              {preview}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center pt-12">
          <MapPin className="h-4 w-4 text-foreground/30" strokeWidth={1.75} />
          {totalPins > 0 ? (
            <span className="mt-1 text-[9px] font-medium text-[#ffb7d5]/80">{totalPins}</span>
          ) : null}
        </div>
      )}
    </aside>
  );
}
