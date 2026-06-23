"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PublicNavBar } from "@/components/layout/PublicNavBar";
import { AuthAccountChip } from "@/components/layout/AuthAccountChip";
import { ThemePicker } from "@/components/theme/ThemePicker";
import { useAuth } from "@/hooks/useAuth";

export function SiteHeader() {
  const pathname = usePathname();
  const { isAdmin } = useAuth();
  const isHome = pathname === "/";

  if (pathname.startsWith("/admin") || pathname.startsWith("/maintenance")) {
    return null;
  }

  if (isHome) {
    return (
      <header className="site-chrome fixed inset-x-0 top-0 z-50 border-b border-foreground/10">
        <div className="section-shell flex h-14 min-w-0 items-center gap-2 sm:h-[4.25rem] sm:gap-3">
          <Link
            href="/"
            className="shrink-0 font-display text-xs font-black tracking-[0.14em] text-foreground sm:text-sm sm:tracking-[0.18em]"
          >
            NIKARI
          </Link>

          <div className="min-w-0 flex-1" />

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <AuthAccountChip compact />
            {isAdmin ? <ThemePicker compact /> : null}
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="site-chrome fixed inset-x-0 top-0 z-50 border-b border-foreground/10">
      <div className="section-shell flex items-center gap-3 py-3 sm:gap-4 sm:py-3.5">
        <div className="min-w-0 flex-1">
          <PublicNavBar />
        </div>
        {isAdmin ? <ThemePicker compact /> : null}
        <AuthAccountChip />
      </div>
    </header>
  );
}
