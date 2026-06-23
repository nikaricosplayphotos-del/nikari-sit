import { memo } from "react";
import {
  getPhotoCompletenessStatus,
  PHOTO_COMPLETENESS_COLORS,
  PHOTO_COMPLETENESS_LABELS
} from "@/lib/photos/completeness";
import type { Photo } from "@/lib/types";

type PhotoCompletenessBadgeProps = {
  photo: Pick<Photo, "cosplayer" | "tags">;
  showLabel?: boolean;
  className?: string;
};

function PhotoCompletenessBadgeComponent({ photo, showLabel = false, className = "" }: PhotoCompletenessBadgeProps) {
  const status = getPhotoCompletenessStatus(photo);

  return (
    <span
      className={`inline-flex items-center gap-1.5 ${className}`}
      title={PHOTO_COMPLETENESS_LABELS[status]}
      aria-label={PHOTO_COMPLETENESS_LABELS[status]}
    >
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${PHOTO_COMPLETENESS_COLORS[status]} shadow-[0_0_10px_rgba(0,0,0,0.35)]`} />
      {showLabel ? (
        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/55">
          {PHOTO_COMPLETENESS_LABELS[status]}
        </span>
      ) : null}
    </span>
  );
}

export const PhotoCompletenessBadge = memo(PhotoCompletenessBadgeComponent);
