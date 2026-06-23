"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { COSPLAY_OWNER_SLUG } from "@/lib/cosplay/constants";
import type { CosplayProjectListItem } from "@/lib/cosplay/types";
import { deleteCosplayProjectAction } from "@/services/cosplayActions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CosplayHelpTip } from "./CosplayHelpTip";
import { CosplayProjectCard } from "./CosplayProjectCard";
import { CosplayProjectCreateWizard } from "./CosplayProjectCreateWizard";
import { cosplayActionButtonClass } from "./cosplayUi";

type CosplayDashboardProps = {
  projects: CosplayProjectListItem[];
};

export function CosplayDashboard({ projects }: CosplayDashboardProps) {
  const router = useRouter();
  const [wizardOpen, setWizardOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<CosplayProjectListItem | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDelete(project: CosplayProjectListItem) {
    setPendingDelete(project);
  }

  return (
    <div className="space-y-8 max-sm:space-y-6 sm:space-y-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
              Gerenciador de Cosplay
            </h1>
            <CosplayHelpTip title="Gerenciador de Cosplay" variant="spirit-blossom" trigger="both">
              <p>
                Planeje projetos, organize referências, acompanhe progresso e evolução do cosplay. Só você e
                administradores têm acesso a este painel.
              </p>
            </CosplayHelpTip>
          </div>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-foreground/55 sm:text-base">
            Planeje, acompanhe e evolua seus projetos.
          </p>
        </div>
        <Link href={`/cosplayer/${COSPLAY_OWNER_SLUG}`} className={`${cosplayActionButtonClass} shrink-0 self-start`}>
          Voltar ao perfil
        </Link>
      </header>

      <section className="relative overflow-hidden rounded-[1.35rem] border border-[#ffb7d5]/20 bg-[linear-gradient(135deg,rgba(255,183,213,0.08)_0%,rgba(255,183,213,0.02)_45%,rgba(0,0,0,0.18)_100%)] px-4 py-6 max-sm:px-4 max-sm:py-6 sm:px-8 sm:py-10">
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#ffb7d5]/10 blur-3xl" aria-hidden />
        <div className="relative max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#ffb7d5]/75">Novo Projeto</p>
          <h2 className="mt-2 text-xl font-semibold text-foreground sm:text-2xl">Comece seu próximo projeto</h2>
          <p className="mt-2 text-sm text-foreground/50">
            Defina tipo, objetivo e personagem em poucos passos — sem formulários genéricos.
          </p>
          <button
            type="button"
            onClick={() => setWizardOpen(true)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#ffb7d5]/50 bg-[#ffb7d5] px-5 py-3 text-sm font-semibold text-[#1a0814] shadow-[0_12px_40px_rgba(255,183,213,0.22)] transition hover:brightness-105"
          >
            <span className="text-lg leading-none">+</span>
            Criar Projeto
          </button>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground/90">Meus Projetos</h2>
            <p className="mt-1 text-sm text-foreground/45">
              {projects.length === 0
                ? "Nenhum projeto ainda — crie o primeiro acima."
                : `${projects.length} projeto${projects.length === 1 ? "" : "s"} em acompanhamento`}
            </p>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-foreground/12 bg-black/10 px-6 py-12 text-center">
            <p className="text-sm text-foreground/45">Seus projetos aparecerão aqui assim que você criar o primeiro.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <CosplayProjectCard
                key={project.id}
                project={project}
                href={`/cosplayer/${COSPLAY_OWNER_SLUG}/cosplay/${project.id}`}
                deleting={isPending}
                onDelete={() => handleDelete(project)}
              />
            ))}
          </div>
        )}
      </section>

      <CosplayProjectCreateWizard
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onCreated={(projectId) => {
          setWizardOpen(false);
          router.push(`/cosplayer/${COSPLAY_OWNER_SLUG}/cosplay/${projectId}`);
        }}
      />

      <ConfirmDialog
        open={pendingDelete != null}
        tone="danger"
        title="Excluir projeto"
        description={
          pendingDelete
            ? `Excluir o projeto "${pendingDelete.character_name || pendingDelete.name}"? Esta ação não pode ser desfeita.`
            : ""
        }
        confirmLabel="Excluir"
        isPending={isPending}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          startTransition(async () => {
            await deleteCosplayProjectAction(pendingDelete.id);
            setPendingDelete(null);
            router.refresh();
          });
        }}
      />
    </div>
  );
}
