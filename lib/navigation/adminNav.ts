import type { ComponentType } from "react";

export type AdminNavItem = {
  href: string;
  label: string;
};

export type AdminNavSection = {
  id: string;
  label: string | null;
  items: readonly AdminNavItem[];
};

export const adminNavSections: readonly AdminNavSection[] = [
  {
    id: "overview",
    label: null,
    items: [{ href: "/admin", label: "Dashboard" }]
  },
  {
    id: "conteudo",
    label: "Conteúdo",
    items: [
      { href: "/admin/uploads", label: "Upload" },
      { href: "/admin/albuns", label: "Álbuns" },
      { href: "/admin/vitrine", label: "Vitrine" },
      { href: "/admin/cosplayers", label: "Cosplayers" }
    ]
  },
  {
    id: "personalizacao",
    label: "Personalização",
    items: [{ href: "/admin/effect-lab", label: "Effect Lab" }]
  },
  {
    id: "comunidade",
    label: "Comunidade",
    items: [{ href: "/admin/usuarios", label: "Usuários" }]
  },
  {
    id: "sistema",
    label: "Sistema",
    items: [{ href: "/admin/configuracoes", label: "Configurações" }]
  }
] as const;

export const adminNavItems = adminNavSections.flatMap((section) => section.items);

export const adminPrefetchRoutes = adminNavItems.map((item) => item.href);

export function isAdminNavActive(pathname: string, href: string) {
  if (href === "/admin") {
    return pathname === "/admin";
  }

  if (href === "/admin/usuarios") {
    return pathname === "/admin/usuarios" || pathname.startsWith("/admin/usuarios/");
  }

  return pathname.startsWith(href);
}
