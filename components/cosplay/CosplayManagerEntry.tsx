"use client";

import Link from "next/link";
import { CosplayHelpTip } from "./CosplayHelpTip";

type CosplayManagerEntryProps = {
  href: string;
};

/** Link privado visível apenas para sayuri_lly e administradores. */
export function CosplayManagerEntry({ href }: CosplayManagerEntryProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#ffb7d5]/25 bg-[#ffb7d5]/8 px-3 py-3 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <p className="text-sm font-medium text-[#ffb7d5]">Gerenciador de Cosplay</p>
        <CosplayHelpTip title="Acesso privado" variant="spirit-blossom" trigger="both">
          <p>Só você e administradores veem este atalho. Visitantes continuam vendo apenas favoritos e conteúdo público.</p>
        </CosplayHelpTip>
      </div>
      <Link
        href={href}
        prefetch={false}
        className="rounded-lg border border-[#ffb7d5]/35 bg-[#ffb7d5]/12 px-3 py-2 text-center text-sm font-medium text-[#ffb7d5] transition hover:bg-[#ffb7d5]/20 sm:text-left"
      >
        Abrir painel
      </Link>
    </div>
  );
}
