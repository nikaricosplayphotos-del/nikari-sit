export type GalleryPhotoCountTone = "default" | "spirit" | "celestial";

type GalleryPhotoCountBadgeProps = {
  photoCount: number;
  tone?: GalleryPhotoCountTone;
};

const TONE_SHELL: Record<GalleryPhotoCountTone, string> = {
  default:
    "border-foreground/12 bg-gradient-to-r from-overlay-soft/65 to-overlay-soft/30 shadow-[inset_0_1px_0_color-mix(in_srgb,var(--foreground)_7%,transparent)]",
  spirit:
    "border-fuchsia-300/22 bg-gradient-to-r from-fuchsia-500/14 via-purple-500/10 to-fuchsia-900/5 shadow-[0_0_18px_rgba(192,132,252,0.14),inset_0_1px_0_rgba(255,255,255,0.08)]",
  celestial:
    "border-sky-200/24 bg-gradient-to-r from-sky-400/14 via-violet-300/10 to-sky-950/5 shadow-[0_0_18px_rgba(125,211,252,0.14),inset_0_1px_0_rgba(255,255,255,0.08)]"
};

const TONE_ICON: Record<GalleryPhotoCountTone, string> = {
  default: "bg-accent/14 text-accent",
  spirit: "bg-fuchsia-400/18 text-fuchsia-200",
  celestial: "bg-sky-300/18 text-sky-100"
};

const TONE_LABEL: Record<GalleryPhotoCountTone, string> = {
  default: "text-accent/75",
  spirit: "text-fuchsia-200/70",
  celestial: "text-sky-200/75"
};

const TONE_COUNT: Record<GalleryPhotoCountTone, string> = {
  default: "text-foreground/88",
  spirit: "text-fuchsia-50/92",
  celestial: "text-sky-50/92"
};

function GalleryIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden fill="none">
      <rect x="1.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.2" />
      <rect x="9.5" y="1.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.2" />
      <rect x="1.5" y="9.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.2" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function GalleryPhotoCountBadge({ photoCount, tone = "default" }: GalleryPhotoCountBadgeProps) {
  const label = photoCount === 1 ? "foto" : "fotos";

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 backdrop-blur-sm sm:gap-2 sm:px-2.5 sm:py-1 ${TONE_SHELL[tone]}`}
      aria-label={`Galeria com ${photoCount} ${label}`}
    >
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full sm:h-[1.125rem] sm:w-[1.125rem] ${TONE_ICON[tone]}`}
      >
        <GalleryIcon className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
      </span>
      <span className={`text-[9px] font-bold uppercase leading-none tracking-[0.1em] sm:text-[10px] sm:tracking-[0.12em] ${TONE_COUNT[tone]}`}>
        <span className={TONE_LABEL[tone]}>Galeria</span>
        <span className="mx-1 opacity-35" aria-hidden>
          ·
        </span>
        <span className="tabular-nums">{photoCount.toLocaleString("pt-BR")}</span> {label}
      </span>
    </div>
  );
}
