"use client";

import Link, { type LinkProps } from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAdminNavigation } from "@/components/admin/AdminNavigationProvider";
import { isAdminNavActive } from "@/lib/navigation/adminNav";

type AdminNavLinkProps = LinkProps & {
  className?: string;
  activeClassName?: string;
  pendingClassName?: string;
  children: ReactNode;
};

export function AdminNavLink({
  href,
  className = "",
  activeClassName = "",
  pendingClassName = "opacity-75",
  children,
  onClick,
  ...props
}: AdminNavLinkProps) {
  const pathname = usePathname();
  const { pendingHref, beginNavigation } = useAdminNavigation();
  const target = typeof href === "string" ? href : href.pathname ?? "";
  const isActive = isAdminNavActive(pathname, target);
  const isPending = pendingHref === target;

  return (
    <Link
      href={href}
      prefetch
      className={`${className}${isActive ? ` ${activeClassName}` : ""}${isPending ? ` ${pendingClassName}` : ""}`}
      aria-current={isActive ? "page" : undefined}
      data-pending={isPending ? "true" : undefined}
      onClick={(event) => {
        beginNavigation(target);
        onClick?.(event);
      }}
      {...props}
    >
      {children}
    </Link>
  );
}
