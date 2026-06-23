"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

type PhotoViewerFrameProps = {
  children: ReactNode;
  className?: string;
  animateKey?: string;
  contentWidth?: "fit" | "full";
  compact?: boolean;
};

export function PhotoViewerFrame({
  children,
  className = "",
  animateKey,
  contentWidth = "fit",
  compact = false
}: PhotoViewerFrameProps) {
  const contentWidthClass = contentWidth === "full" ? "w-full" : "w-fit";
  const frameShellClass = compact
    ? "rounded-[0.85rem] border border-foreground/20 bg-foreground/[0.04] p-1 shadow-[0_12px_28px_rgba(0,0,0,0.32)] backdrop-blur-sm"
    : "rounded-[1rem] border border-foreground/20 bg-foreground/[0.04] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.38)] backdrop-blur-sm sm:rounded-[1.2rem] sm:p-2 lg:p-2.5";
  const frameInnerClass = compact
    ? "rounded-[0.65rem]"
    : "rounded-[0.75rem] sm:rounded-[0.95rem]";

  return (
    <motion.div
      key={animateKey}
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.38, ease: "easeOut" }}
      className={`relative flex max-w-full justify-center ${className}`}
    >
      <div className={`relative ${contentWidthClass} max-w-full overflow-hidden ${frameShellClass}`}>
        <div className={`relative overflow-hidden ${frameInnerClass}`}>{children}</div>
      </div>
    </motion.div>
  );
}
