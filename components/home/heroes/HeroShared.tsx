"use client";

import { motion } from "framer-motion";
import { InstagramBrandLink } from "@/components/layout/InstagramBrandLink";
import { HERO_ABOUT_TEXT, HERO_ABOUT_TITLE } from "@/lib/home/heroAbout";

export function CameraIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden className={className}>
      <path
        d="M10 22h8l3-5h22l3 5h8a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V26a4 4 0 0 1 4-4Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="36" r="10" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="32" cy="36" r="4.5" stroke="currentColor" strokeWidth="2" />
      <path d="M48 26h3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

type HeroIntroProps = {
  align?: "center" | "left";
  compact?: boolean;
  gradientTitle?: boolean;
};

export function HeroIntro({ align = "center", compact = false, gradientTitle = false }: HeroIntroProps) {
  const alignClass = align === "left" ? "items-start text-left" : "items-center text-center";
  const titleSizeClass = compact
    ? "text-3xl tracking-[0.18em] sm:text-4xl"
    : gradientTitle
      ? "text-4xl tracking-[0.2em] sm:text-6xl md:text-7xl"
      : "text-4xl tracking-[0.24em] sm:text-6xl md:text-7xl";
  const titleStyleClass = compact || !gradientTitle ? "text-gradient-nikari-title" : "text-gradient-hero";
  const titleTypographyClass = `font-display font-black uppercase ${titleSizeClass}`;

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className={`text-accent ${compact ? "mb-3" : "mb-5 sm:mb-7"}`}
      >
        <CameraIcon className={`${align === "left" ? "" : "mx-auto "} ${compact ? "h-9 w-9 sm:h-10 sm:w-10" : "h-12 w-12 sm:h-14 sm:w-14"}`} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.1, ease: "easeOut" }}
        className={`inline-flex flex-col ${align === "left" ? "items-start" : "items-center"}`}
      >
        <span className="nikari-title-stack">
          <span aria-hidden className={`nikari-title-glow-layer ${titleTypographyClass}`}>
            NIKARI
          </span>
          <h1 className={`${titleTypographyClass} ${titleStyleClass}`}>NIKARI</h1>
        </span>
        <div
          className={`nikari-title-charge-beam ${compact ? "nikari-title-charge-beam--compact" : ""}`}
          aria-hidden
        >
          <span className="nikari-title-charge-beam__track" />
          <span className="nikari-title-charge-beam__runner">
            <span className="nikari-title-charge-beam__core" />
            <span className="nikari-title-charge-beam__feixe" />
          </span>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.18, ease: "easeOut" }}
        className={`mt-5 flex w-full flex-col sm:mt-6 ${alignClass}`}
      >
        <p className="font-display text-[10px] font-black uppercase tracking-[0.3em] text-accent-soft">{HERO_ABOUT_TITLE}</p>
        <p
          className={`mt-3 text-sm leading-7 text-muted sm:text-[15px] ${align === "center" ? "mx-auto max-w-md" : "max-w-lg"}`}
        >
          {HERO_ABOUT_TEXT}
        </p>
        <div className={`mt-5 sm:mt-6 ${align === "center" ? "flex justify-center" : ""}`}>
          <InstagramBrandLink />
        </div>
      </motion.div>
    </>
  );
}

export function HeroDecorIcons() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, delay: 0.42 }}
      className="mt-8 flex w-full max-w-md items-center justify-center gap-4 sm:mt-10"
      aria-hidden
    >
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-accent/15 to-accent/45" />
      <div className="flex items-center gap-4 text-accent/85">
        <ApertureIcon className="h-4 w-4 sm:h-5 sm:w-5" />
        <BrightnessIcon className="h-4 w-4 sm:h-5 sm:w-5" />
        <FilmIcon className="h-4 w-4 sm:h-5 sm:w-5" />
      </div>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-accent/15 to-accent/45" />
    </motion.div>
  );
}

function ApertureIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 3.5 15.8 12 12 20.5 8.2 12Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function BrightnessIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4l1.4-1.4M17 7l1.4-1.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function FilmIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <rect x="4" y="6" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 6v12M12 6v12M16 6v12" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="8" cy="9" r="1" fill="currentColor" />
      <circle cx="8" cy="15" r="1" fill="currentColor" />
      <circle cx="16" cy="9" r="1" fill="currentColor" />
      <circle cx="16" cy="15" r="1" fill="currentColor" />
    </svg>
  );
}
