"use client";

import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-foreground/10 bg-background/80 pb-24 pt-10 md:py-10">
      <div className="section-shell flex flex-col gap-3 text-sm text-foreground/45 md:flex-row md:items-center md:justify-between">
        <p className="font-display text-xs uppercase tracking-[0.24em] text-gradient-orange">NIKARI Photography Platform</p>
        <p>Transformando momentos em memórias.</p>
      </div>
    </footer>
  );
}
