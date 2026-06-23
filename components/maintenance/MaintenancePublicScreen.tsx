"use client";

import { Clock3 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function MaintenancePublicScreen() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function refreshStatus() {
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <section className="maintenance-public-screen section-shell flex min-h-dvh flex-col items-center justify-center px-4 py-16 text-center sm:py-24">
      <div className="maintenance-surface-card maintenance-surface-card--inactive w-full max-w-lg rounded-3xl px-6 py-10 sm:px-10 sm:py-12">
        <span className="maintenance-icon-wrap mx-auto h-12 w-12 rounded-2xl" aria-hidden>
          <Clock3 className="h-5 w-5" strokeWidth={1.75} />
        </span>
        <p className="mt-5 font-display text-[10px] font-black uppercase tracking-[0.24em] text-foreground/42">
          NIKARI
        </p>
        <h1 className="mt-3 font-display text-2xl font-black tracking-[0.05em] text-foreground sm:text-3xl">
          Voltaremos em breve
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-foreground/55 sm:text-base">
          Estamos realizando melhorias na plataforma para entregar uma experiência ainda melhor. Agradecemos a
          compreensão.
        </p>

        <button
          type="button"
          disabled={isPending}
          onClick={refreshStatus}
          className="maintenance-action-button mt-8 rounded-xl px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.1em]"
        >
          {isPending ? "Verificando..." : "Verificar novamente"}
        </button>
      </div>
    </section>
  );
}
