"use client";

import { useCallback, useState } from "react";
import { PhotoDownloadNoticeModal } from "@/components/gallery/PhotoDownloadNoticeModal";
import { getPhotoDownloadPath } from "@/lib/photos/download";

type PhotoDownloadButtonProps = {
  photoId: string;
  className?: string;
};

export function PhotoDownloadButton({ photoId, className = "" }: PhotoDownloadButtonProps) {
  const [open, setOpen] = useState(false);

  const startDownload = useCallback(() => {
    const link = document.createElement("a");
    link.href = getPhotoDownloadPath(photoId);
    link.rel = "noopener";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }, [photoId]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        <span aria-hidden>⬇</span>
        Download original
      </button>

      <PhotoDownloadNoticeModal
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          startDownload();
        }}
      />
    </>
  );
}
