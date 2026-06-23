"use client";

import Link from "next/link";
import { PhotoViewTracker } from "@/components/gallery/PhotoViewTracker";
import { PhotoInfoPanel } from "@/components/gallery/PhotoInfoPanel";
import { PhotoViewerMedia } from "@/components/gallery/PhotoViewerMedia";
import { FadeInUp } from "@/components/ui/PageMotion";
import type { Photo } from "@/lib/types";

type PhotoViewerProps = {
  photo: Photo;
  previous: Photo | null;
  next: Photo | null;
};

export function PhotoViewer({ photo, previous, next }: PhotoViewerProps) {
  return (
    <section className="relative min-h-screen overflow-hidden px-4 pb-16 pt-28 sm:pt-32">
      <PhotoViewTracker photoId={photo.id} />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-transparent" />

      <div className="section-shell">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <FadeInUp>
            <PhotoViewerMedia photo={photo} />
          </FadeInUp>

          <FadeInUp delay={0.12}>
            <PhotoInfoPanel photo={photo} layout="page" />
          </FadeInUp>
        </div>

        <FadeInUp delay={0.24} className="mt-8 flex gap-3">
          {previous ? (
            <Link
              href={`/photo/${previous.id}`}
              prefetch={false}
              className="rounded-full border border-foreground/10 bg-foreground/[0.03] px-5 py-3 text-sm text-foreground/70 transition hover:border-accent/45 hover:text-foreground"
            >
              Anterior
            </Link>
          ) : null}
          {next ? (
            <Link href={`/photo/${next.id}`} prefetch={false} className="neon-button rounded-full px-5 py-3 text-sm">
              Próxima
            </Link>
          ) : null}
        </FadeInUp>
      </div>
    </section>
  );
}
