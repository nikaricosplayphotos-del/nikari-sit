"use client";

import { usePathname } from "next/navigation";
import { PublicNavButton } from "@/components/layout/PublicNavButton";
import { publicNavItems } from "@/lib/navigation/publicNav";

type PublicNavBarProps = {
  className?: string;
};

export function PublicNavBar({ className = "" }: PublicNavBarProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegação principal"
      className={`nikari-hide-scrollbar flex flex-nowrap items-center justify-center gap-1.5 overflow-x-auto sm:gap-2.5 ${className}`}
    >
      {publicNavItems.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

        return <PublicNavButton key={item.href} href={item.href} label={item.label} active={active} />;
      })}
    </nav>
  );
}
