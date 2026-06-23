"use client";

import "./live-frame-base.css";

type FramePhotoProps = {
  photoSrc?: string | null;
  className?: string;
};

export function FramePhoto({ photoSrc, className = "" }: FramePhotoProps) {
  if (photoSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={photoSrc} alt="" className={`lf-frame__photo ${className}`.trim()} />
    );
  }

  return <div className={`lf-frame__photo lf-frame__photo--mock ${className}`.trim()} aria-hidden />;
}
