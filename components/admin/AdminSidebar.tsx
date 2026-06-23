"use client";

import {
  AlbumIcon,
  DashboardIcon,
  SettingsIcon,
  ShowcaseIcon,
  SparklesIcon,
  TagIcon,
  UploadIcon,
  UsersIcon
} from "@/components/admin/AdminIcons";
import { AdminNavBadge } from "@/components/admin/AdminNavBadge";
import { AdminNavLink } from "@/components/admin/AdminNavLink";
import { usePendingUsersCount } from "@/hooks/usePendingUsersCount";
import { adminNavSections } from "@/lib/navigation/adminNav";

const navIcons = {
  "/admin": DashboardIcon,
  "/admin/uploads": UploadIcon,
  "/admin/albuns": AlbumIcon,
  "/admin/vitrine": ShowcaseIcon,
  "/admin/cosplayers": TagIcon,
  "/admin/effect-lab": SparklesIcon,
  "/admin/usuarios": UsersIcon,
  "/admin/configuracoes": SettingsIcon
} as const;

const activeClass =
  "border border-accent/35 bg-accent/20 text-accent shadow-[0_0_24px_color-mix(in_srgb,var(--accent)_12%,transparent)]";
const idleClass = "text-foreground/45 hover:bg-foreground/[0.04] hover:text-foreground/80";

type AdminSidebarProps = {
  pendingUsersCount?: number;
};

export function AdminSidebar({ pendingUsersCount = 0 }: AdminSidebarProps) {
  const pendingCount = usePendingUsersCount(pendingUsersCount);

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-foreground/10 bg-background lg:flex lg:flex-col">
        <div className="flex h-16 items-center justify-between border-b border-foreground/10 px-5">
          <AdminNavLink href="/admin" className="font-display text-sm font-black uppercase tracking-[0.18em] text-foreground">
            Admin
          </AdminNavLink>
        </div>

        <nav className="admin-scroll-orange flex-1 space-y-5 overflow-y-auto px-3 py-5">
          {adminNavSections.map((section) => (
            <div key={section.id} className="space-y-1">
              {section.label ? (
                <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-foreground/28">
                  {section.label}
                </p>
              ) : null}

              {section.items.map((item) => {
                const Icon = navIcons[item.href as keyof typeof navIcons] ?? DashboardIcon;
                const showPendingBadge = item.href === "/admin/usuarios";

                return (
                  <AdminNavLink
                    key={item.href}
                    href={item.href}
                    activeClassName={activeClass}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${idleClass}`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="min-w-0 flex-1">{item.label}</span>
                    {showPendingBadge ? <AdminNavBadge count={pendingCount} /> : null}
                  </AdminNavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-foreground/10 p-4">
          <AdminNavLink href="/" className="text-xs font-semibold text-foreground/40 transition hover:text-accent">
            Ver site
          </AdminNavLink>
        </div>
      </aside>

      <nav className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-4 rounded-2xl border border-foreground/10 bg-background p-1 shadow-[0_18px_50px_rgba(0,0,0,0.5)] sm:grid-cols-8 lg:hidden">
        {adminNavSections.flatMap((section) => section.items).map((item) => {
          const Icon = navIcons[item.href as keyof typeof navIcons] ?? DashboardIcon;
          const showPendingBadge = item.href === "/admin/usuarios";

          return (
            <AdminNavLink
              key={item.href}
              href={item.href}
              aria-label={
                showPendingBadge && pendingCount > 0
                  ? `${item.label} (${pendingCount} pendente${pendingCount === 1 ? "" : "s"})`
                  : item.label
              }
              activeClassName="bg-accent/18 text-accent"
              className="relative flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl text-[9px] font-bold text-foreground/38 transition hover:text-foreground/75"
            >
              <span className="relative">
                <Icon className="h-4 w-4" />
                {showPendingBadge ? (
                  <AdminNavBadge count={pendingCount} className="absolute -right-2 -top-2 min-h-[0.95rem] min-w-[0.95rem] px-1 text-[8px]" />
                ) : null}
              </span>
              <span className="max-w-full truncate">{item.label}</span>
            </AdminNavLink>
          );
        })}
      </nav>
    </>
  );
}
