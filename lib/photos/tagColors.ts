import { isGroupTag } from "@/lib/photos/groupPhoto";

const TAG_CHIP_PALETTE = [
  "border-sky-400/35 bg-sky-500/14 text-sky-100/92 shadow-[0_0_12px_rgba(56,189,248,0.12)]",
  "border-rose-400/35 bg-rose-500/14 text-rose-100/92 shadow-[0_0_12px_rgba(251,113,133,0.12)]",
  "border-amber-400/35 bg-amber-500/14 text-amber-100/92 shadow-[0_0_12px_rgba(251,191,36,0.12)]",
  "border-emerald-400/35 bg-emerald-500/14 text-emerald-100/92 shadow-[0_0_12px_rgba(52,211,153,0.12)]",
  "border-violet-400/35 bg-violet-500/14 text-violet-100/92 shadow-[0_0_12px_rgba(167,139,250,0.12)]"
] as const;

export const GROUP_TAG_CHIP_CLASS = "tag-chip-grupo";
export const GROUP_TAG_LINK_CLASS = "tag-link-grupo";
export const GROUP_COSPLAYER_CARD_CLASS = "cosplayer-card-grupo";
export const GROUP_ALBUM_HEADER_CLASS = "group-album-header";
export const PLACEHOLDER_COSPLAYER_CARD_CLASS = "cosplayer-card-dash";
export const PLACEHOLDER_ALBUM_HEADER_CLASS = "dash-album-header";
export const UNASSIGNED_COSPLAYER_CARD_CLASS = "cosplayer-card-sem-registro";
export const UNASSIGNED_ALBUM_HEADER_CLASS = "sem-registro-album-header";
export const COLLABORATOR_COSPLAYER_CARD_CLASS = "cosplayer-card-collaborator";

const ADMIN_TAG_CHIP_BASE =
  "inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#ff6600]/25 bg-[#ff6600]/10 font-semibold text-[#ff9a3d] transition hover:border-red-300/35 hover:bg-red-500/10 hover:text-red-100 disabled:opacity-50";

const ADMIN_TAG_CHIP_COMPACT_BASE =
  "inline-flex max-w-full items-center gap-1 rounded-full border border-[#ff6600]/25 bg-[#ff6600]/10 font-semibold text-[#ff9a3d] transition hover:border-red-300/35 hover:bg-red-500/10 hover:text-red-100 disabled:opacity-50";

export function getTagChipColorClass(colorIndex: number) {
  return TAG_CHIP_PALETTE[colorIndex % TAG_CHIP_PALETTE.length];
}

export function getPublicTagChipClass(tag: string, colorIndex: number, compact = false) {
  const sizeClass = compact
    ? "px-1.5 py-px text-[6px] sm:px-2 sm:py-0.5 sm:text-[7px]"
    : "px-2 py-0.5 text-[7px] sm:px-2.5 sm:py-1 sm:text-[8px]";

  if (isGroupTag(tag)) {
    return `inline-block max-w-full truncate rounded-full border font-bold uppercase tracking-[0.06em] backdrop-blur-sm ${GROUP_TAG_CHIP_CLASS} ${sizeClass}`;
  }

  return `inline-block max-w-full truncate rounded-full border font-bold uppercase tracking-[0.06em] backdrop-blur-sm ${getTagChipColorClass(colorIndex)} ${sizeClass}`;
}

export function getAdminTagChipClass(tag: string, compact = false) {
  const sizeClass = compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]";
  const gapClass = compact ? "gap-1" : "gap-1.5";

  if (isGroupTag(tag)) {
    return `inline-flex max-w-full items-center ${gapClass} rounded-full border font-semibold transition hover:opacity-90 disabled:opacity-50 ${GROUP_TAG_CHIP_CLASS} ${sizeClass}`;
  }

  const base = compact ? ADMIN_TAG_CHIP_COMPACT_BASE : ADMIN_TAG_CHIP_BASE;
  return `${base} ${sizeClass}`;
}

export function getTagsOverviewBarClass(tag: string) {
  return isGroupTag(tag) ? "h-full rounded-full tag-bar-grupo" : "h-full rounded-full bg-[#ff6600]";
}
