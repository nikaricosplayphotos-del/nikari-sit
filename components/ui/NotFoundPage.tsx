"use client";

import Link from "next/link";
import { FadeInUp } from "@/components/ui/PageMotion";

type NotFoundPageProps = {
  title?: string;
  description?: string;
};

export function NotFoundPage({
  title = "Página não encontrada",
  description = "O endereço pode estar incorreto ou o conteúdo não está mais disponível na galeria NIKARI."
}: NotFoundPageProps) {
  return (
    <section className="section-shell flex min-h-[calc(100dvh-8rem)] flex-col items-center justify-center py-24 text-center sm:py-32">
      <FadeInUp className="w-full max-w-2xl">
        <div className="glass-panel relative overflow-hidden rounded-3xl px-6 py-14 sm:px-10 sm:py-16">
          <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-accent/35 to-transparent" />
          <p className="font-display text-[11px] font-black uppercase tracking-[0.36em] text-accent-soft">404</p>
          <h1 className="mt-5 font-display text-3xl font-black uppercase tracking-[0.1em] text-gradient-steel sm:text-4xl md:text-5xl">
            {title}
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-foreground/55 sm:text-base">{description}</p>
          <Link href="/" className="neon-button mt-8 inline-flex rounded-full px-8 py-4 text-xs font-black uppercase tracking-[0.16em]">
            Voltar ao início
          </Link>
        </div>
      </FadeInUp>
    </section>
  );
}
