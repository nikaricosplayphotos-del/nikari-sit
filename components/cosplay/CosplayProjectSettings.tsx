"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  COSPLAY_PROJECT_STATUSES,
  COSPLAY_PROJECT_STATUS_LABELS
} from "@/lib/cosplay/constants";
import { capitalizeWords, COSPLAY_PROJECT_TYPE_META, resolveProjectStatus, resolveProjectType } from "@/lib/cosplay/projectIdentity";
import { restartCosplayProjectOnboarding } from "@/lib/cosplay/cosplayHelpContent";
import type { CosplayProject } from "@/lib/cosplay/types";
import { updateCosplayProjectAction } from "@/services/cosplayActions";
import { CosplaySelect } from "./CosplaySelect";
import { cosplayButtonClass, cosplayInputClass } from "./cosplayUi";

type CosplayProjectSettingsProps = {
  open: boolean;
  onClose: () => void;
  project: CosplayProject;
  isPending: boolean;
  startTransition: (fn: () => Promise<void>) => void;
};

export function CosplayProjectSettings({
  open,
  onClose,
  project,
  isPending,
  startTransition
}: CosplayProjectSettingsProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState({
    name: project.name,
    character_name: project.character_name ?? "",
    source_media: project.source_media ?? "",
    target_event: project.target_event ?? "",
    competition_date: project.competition_date ?? "",
    description: project.description ?? "",
    status: resolveProjectStatus(project.status)
  });

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;

    setForm({
      name: project.name,
      character_name: project.character_name ?? "",
      source_media: project.source_media ?? "",
      target_event: project.target_event ?? "",
      competition_date: project.competition_date ?? "",
      description: project.description ?? "",
      status: resolveProjectStatus(project.status)
    });
  }, [open, project]);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, open]);

  function saveSettings() {
    startTransition(async () => {
      await updateCosplayProjectAction(project.id, {
        name: form.name.trim() || project.name,
        character_name: form.character_name.trim() || null,
        source_media: form.source_media.trim() || null,
        target_event: form.target_event.trim() || null,
        competition_date: form.competition_date || null,
        description: form.description.trim() || null,
        status: form.status
      });
      onClose();
      router.refresh();
    });
  }

  if (!open || !mounted) return null;

  const projectType = resolveProjectType(project.project_type);
  const typeMeta = COSPLAY_PROJECT_TYPE_META[projectType];

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
        aria-label="Fechar configurações"
        onClick={onClose}
      />
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-[1.35rem] border border-[#ffb7d5]/28 bg-[linear-gradient(165deg,rgba(45,16,48,0.98)_0%,rgba(59,21,72,0.96)_45%,rgba(37,16,52,0.98)_100%)] p-4 shadow-[0_24px_80px_rgba(0,0,0,0.55),0_0_40px_rgba(244,114,182,0.14)] sm:rounded-2xl sm:p-5">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.12em] ${typeMeta.badgeClass}`}>
                {typeMeta.label}
              </span>
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#ffb7d5]/75">Configurações</p>
            <h2 className="mt-1 text-lg font-bold text-[var(--foreground)]">Projeto</h2>
            <p className="mt-1 text-xs text-white/45">Nome, personagem, evento e status.</p>
          </div>
          <button type="button" className="text-xs text-white/45 transition hover:text-white/75" onClick={onClose}>
            Fechar
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {(
            [
              ["name", "Nome do projeto"],
              ["character_name", "Personagem"],
              ["source_media", "Anime/Jogo/Série"],
              ["target_event", "Evento alvo"],
              ["competition_date", "Data da competição"]
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block text-sm">
              <span className="mb-1 block text-white/55">{label}</span>
              <input
                className={cosplayInputClass}
                type={key === "competition_date" ? "date" : "text"}
                value={form[key]}
                onChange={(event) => {
                  const value =
                    key === "character_name" || key === "source_media"
                      ? capitalizeWords(event.target.value)
                      : event.target.value;
                  setForm((current) => ({ ...current, [key]: value }));
                }}
              />
            </label>
          ))}
          <label className="block text-sm md:col-span-2">
            <span className="mb-1 block text-white/55">Descrição</span>
            <textarea
              className={`${cosplayInputClass} min-h-[96px]`}
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            />
          </label>
          <label className="block text-sm md:col-span-2">
            <span className="mb-1 block text-white/55">Status</span>
            <CosplaySelect
              aria-label="Status do projeto"
              value={form.status}
              onChange={(status) => setForm((current) => ({ ...current, status }))}
              options={COSPLAY_PROJECT_STATUSES.map((status) => ({
                value: status,
                label: COSPLAY_PROJECT_STATUS_LABELS[status]
              }))}
            />
          </label>
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          <button type="button" className={`${cosplayButtonClass} w-full sm:w-auto`} disabled={isPending} onClick={saveSettings}>
            {isPending ? "Salvando..." : "Salvar configurações"}
          </button>
          <button
            type="button"
            className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white/55 transition hover:text-white/75"
            onClick={() => {
              restartCosplayProjectOnboarding(project.id);
              onClose();
            }}
          >
            Ver tour novamente
          </button>
          <button
            type="button"
            className="rounded-lg border border-white/10 px-3 py-2 text-sm text-white/55 transition hover:text-white/75"
            onClick={onClose}
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
