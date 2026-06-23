"use client";

import Link from "next/link";
import type { SiteOwnerPublicProfile } from "@/lib/site/owner";

type SiteOwnerProfileLinkProps = {
  owner: SiteOwnerPublicProfile;
  viewerProfileId: string;
};

export function SiteOwnerProfileLink({ owner, viewerProfileId }: SiteOwnerProfileLinkProps) {
  if (owner.id === viewerProfileId) {
    return null;
  }

  const label = owner.display_name?.trim() || "NIKARI";

  return (
    <div className="rounded-2xl border border-foreground/10 bg-foreground/[0.02] p-4">
      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent-soft/60">Comunidade</p>
      <p className="mt-2 text-sm text-foreground/55">
        Conheça o fotógrafo e criador do site NIKARI.
      </p>
      <Link
        href={`/user/${owner.id}`}
        className="mt-3 flex w-full items-center justify-between gap-3 rounded-xl border border-foreground/12 bg-foreground/[0.03] px-4 py-3 text-left transition hover:border-accent/35 hover:bg-accent/8"
      >
        <span>
          <span className="block text-sm font-semibold text-foreground/85">Perfil de {label}</span>
          <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/40">
            Fotógrafo · Criador NIKARI
          </span>
        </span>
        <span className="text-sm text-accent" aria-hidden>
          →
        </span>
      </Link>
    </div>
  );
}
