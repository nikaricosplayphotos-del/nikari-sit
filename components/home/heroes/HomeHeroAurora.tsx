"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { PhotoImage } from "@/components/gallery/PhotoImage";
import { LayoutAmbient } from "@/components/home/heroes/LayoutAmbient";
import { HeroDecorIcons, HeroIntro } from "@/components/home/heroes/HeroShared";
import { PublicNavBar } from "@/components/layout/PublicNavBar";
import { useInViewport } from "@/hooks/useInViewport";
import { useMobileViewport } from "@/hooks/useMobileViewport";
import type { CardPosition, FloatingCardLayout } from "@/lib/home/floatingCards";
import type { Photo } from "@/lib/types";

function FloatingPhotoCard({
  photo,
  index,
  position,
  sizeClass,
  imageSizes,
  visibilityClass,
  floatActive
}: {
  photo?: Photo;
  index: number;
  position: CardPosition;
  sizeClass: string;
  imageSizes: string;
  visibilityClass: string;
  floatActive: boolean;
}) {
  return (
    <motion.div
      style={{
        top: position.top,
        right: position.right,
        bottom: position.bottom,
        left: position.left
      }}
      initial={{ opacity: 0, y: 28, scale: 0.94, rotate: position.rotate }}
      animate={{
        opacity: 1,
        y: floatActive ? [0, -12 - index * 2, 0] : 0,
        scale: 1,
        rotate: position.rotate
      }}
      transition={{
        opacity: { duration: 0.55, delay: 0.25 + index * 0.08 },
        scale: { duration: 0.55, delay: 0.25 + index * 0.08 },
        y: floatActive
          ? {
              duration: 5.2 + index * 0.35,
              repeat: Infinity,
              ease: "easeInOut",
              delay: index * 0.22
            }
          : { duration: 0.3, ease: "easeOut" }
      }}
      className={`hero-floating-card pointer-events-none absolute overflow-hidden rounded-xl border border-foreground/12 bg-surface-card shadow-[var(--shadow-card)] sm:border-foreground/16 ${sizeClass} ${visibilityClass}`}
    >
      {photo ? (
        <PhotoImage
          photo={photo}
          alt={photo.title}
          fill
          sizes={imageSizes}
          loading="lazy"
          fetchPriority="low"
          className="object-cover opacity-80 saturate-110 sm:opacity-88"
        />
      ) : (
        <div className="flex h-full items-center justify-center bg-[radial-gradient(circle,var(--accent-tint-20),transparent_62%)]">
          <span className="font-display text-[10px] tracking-[0.24em] text-foreground/35">NIKARI</span>
        </div>
      )}
      <div className="absolute inset-0 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--accent)_6%,transparent),transparent_55%)]" />
    </motion.div>
  );
}

function FloatingPhoto({
  photo,
  index,
  layout,
  floatActive,
  isMobile
}: {
  photo?: Photo;
  index: number;
  layout: FloatingCardLayout;
  floatActive: boolean;
  isMobile: boolean;
}) {
  if (isMobile) {
    return (
      <FloatingPhotoCard
        photo={photo}
        index={index}
        position={layout.mobile}
        sizeClass="h-28 w-[4.75rem]"
        imageSizes="120px"
        visibilityClass="lg:hidden"
        floatActive={floatActive}
      />
    );
  }

  return (
    <FloatingPhotoCard
      photo={photo}
      index={index}
      position={layout.desktop}
      sizeClass="w-40 aspect-[24/32] xl:w-44"
      imageSizes="(min-width: 1280px) 220px, 200px"
      visibilityClass="hidden lg:block"
      floatActive={floatActive}
    />
  );
}

type HomeHeroAuroraProps = {
  floatingPhotos: Photo[];
  floatingCardLayouts: FloatingCardLayout[];
};

export function HomeHeroAurora({ floatingPhotos, floatingCardLayouts }: HomeHeroAuroraProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const isMobile = useMobileViewport();
  const isHeroInView = useInViewport(sectionRef, { rootMargin: "12% 0px", threshold: 0.01 });
  const floatActive = isHeroInView;
  const cards = Array.from({ length: 5 }).map((_, index) => floatingPhotos[index]);

  return (
    <section
      ref={sectionRef}
      className="hero-viewport-gated relative flex min-h-[88vh] items-center justify-center overflow-hidden border-b border-foreground/5 px-4 pt-24 pb-16 lg:min-h-[92vh]"
      data-viewport-active={isHeroInView ? "true" : "false"}
    >
      <LayoutAmbient />

      <div className="hero-floating-layer pointer-events-none absolute inset-0 overflow-hidden">
        {cards.map((photo, index) => (
          <FloatingPhoto
            key={`${photo?.id ?? "placeholder"}-${index}`}
            photo={photo}
            index={index}
            layout={floatingCardLayouts[index]}
            floatActive={floatActive}
            isMobile={isMobile}
          />
        ))}
      </div>

      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center px-2 text-center sm:max-w-4xl">
        <HeroIntro align="center" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.3, ease: "easeOut" }}
          className="nikari-nav-shell mt-7 w-full max-w-2xl sm:mt-9"
        >
          <PublicNavBar />
        </motion.div>

        <HeroDecorIcons />
      </div>
    </section>
  );
}
