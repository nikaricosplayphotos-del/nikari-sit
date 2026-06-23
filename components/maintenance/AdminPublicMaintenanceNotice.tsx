"use client";

import { Eye } from "lucide-react";
import { usePathname } from "next/navigation";

export function AdminPublicMaintenanceNotice() {
  const pathname = usePathname();

  if (
    pathname.startsWith("/admin") ||
    pathname === "/maintenance" ||
    pathname.startsWith("/login")
  ) {
    return null;
  }

  return (
    <div
      className="border-b border-[var(--maintenance-border)] bg-[var(--maintenance-banner-bg)] px-3 py-2.5 backdrop-blur-md sm:px-4"
      role="status"
      aria-live="polite"
    >
      <div className="section-shell flex flex-wrap items-center gap-3 text-xs sm:text-sm">
        <span className="maintenance-icon-wrap h-7 w-7 shrink-0 rounded-md" aria-hidden>
          <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
        </span>
        <span className="maintenance-status-badge maintenance-status-badge--active inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em]">
          Visão administrativa
        </span>
        <p className="text-[var(--maintenance-fg-muted)]">
          O site público está em manutenção. Você está vendo esta página porque possui acesso administrativo.
        </p>
      </div>
    </div>
  );
}
