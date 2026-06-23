"use client";

import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import {
  COSPLAY_PROJECT_OBJECTIVES,
  COSPLAY_PROJECT_OBJECTIVE_META,
  COSPLAY_PROJECT_TYPES,
  COSPLAY_PROJECT_TYPE_META,
  capitalizeWords,
  type CosplayProjectObjective,
  type CosplayProjectType
} from "@/lib/cosplay/projectIdentity";
import { createCosplayProjectAction } from "@/services/cosplayActions";
import { cosplayInputClass } from "./cosplayUi";

type CosplayProjectCreateWizardProps = {
  open: boolean;
  onClose: () => void;
  onCreated: (projectId: string) => void;
};

type WizardForm = {
  projectType: CosplayProjectType | null;
  objective: CosplayProjectObjective | null;
  characterName: string;
  sourceMedia: string;
  eventDate: string;
};

const INITIAL_FORM: WizardForm = {
  projectType: null,
  objective: null,
  characterName: "",
  sourceMedia: "",
  eventDate: ""
};

const STEPS = [
  "Tipo do projeto",
  "Objetivo",
  "Personagem",
  "Mídia",
  "Evento"
] as const;

function StepDots({ current }: { current: number }) {
  return (
    <div className="flex items-center justify-center gap-2">
      {STEPS.map((_, index) => (
        <span
          key={STEPS[index]}
          className={`h-1.5 rounded-full transition-all ${
            index === current ? "w-8 bg-[#ffb7d5]" : index < current ? "w-3 bg-[#ffb7d5]/50" : "w-3 bg-white/15"
          }`}
          aria-hidden
        />
      ))}
    </div>
  );
}

export function CosplayProjectCreateWizard({ open, onClose, onCreated }: CosplayProjectCreateWizardProps) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<WizardForm>(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, isPending, onClose]);

  useEffect(() => {
    if (!open) {
      setStep(0);
      setForm(INITIAL_FORM);
      setError(null);
    }
  }, [open]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  function canAdvance() {
    if (step === 0) return form.projectType !== null;
    if (step === 1) return form.objective !== null;
    if (step === 2) return form.characterName.trim().length > 0;
    if (step === 3) return form.sourceMedia.trim().length > 0;
    return true;
  }

  function goNext() {
    setError(null);
    if (!canAdvance()) {
      setError("Preencha esta etapa antes de continuar.");
      return;
    }
    if (step < STEPS.length - 1) {
      setStep((current) => current + 1);
      return;
    }

    if (!form.projectType || !form.objective) return;

    startTransition(async () => {
      try {
        const id = await createCosplayProjectAction({
          project_type: form.projectType!,
          project_objective: form.objective!,
          character_name: form.characterName.trim(),
          source_media: form.sourceMedia.trim(),
          competition_date: form.eventDate || undefined
        });
        onCreated(id);
        onClose();
      } catch (submitError) {
        const message =
          submitError instanceof Error
            ? submitError.message === "Failed to fetch"
              ? "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente."
              : submitError.message
            : "Não foi possível criar o projeto.";
        setError(message);
      }
    });
  }

  function goBack() {
    setError(null);
    if (step > 0) setStep((current) => current - 1);
  }

  return createPortal(
    <div className="fixed inset-0 z-[230] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cosplay-wizard-title"
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-t-[1.35rem] border border-[#ffb7d5]/20 bg-[linear-gradient(165deg,rgba(28,12,32,0.98)_0%,rgba(18,10,24,0.98)_100%)] shadow-[0_24px_80px_rgba(0,0,0,0.55)] sm:rounded-[1.35rem]"
      >
        <div className="border-b border-white/8 px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ffb7d5]/70">
                Etapa {step + 1} de {STEPS.length}
              </p>
              <h2 id="cosplay-wizard-title" className="mt-1 text-lg font-semibold text-white">
                {STEPS[step]}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="rounded-lg px-2 py-1 text-sm text-white/45 transition hover:bg-white/5 hover:text-white/75"
            >
              Fechar
            </button>
          </div>
          <div className="mt-4">
            <StepDots current={step} />
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {step === 0 ? (
            <div className="space-y-3">
              <p className="text-sm text-white/55">O que você deseja criar?</p>
              {COSPLAY_PROJECT_TYPES.map((type) => {
                const meta = COSPLAY_PROJECT_TYPE_META[type];
                const selected = form.projectType === type;

                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, projectType: type }))}
                    className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition ${
                      selected
                        ? `border-[#ffb7d5]/45 bg-[#ffb7d5]/8 ring-1 ${meta.ringClass}`
                        : "border-white/10 bg-black/20 hover:border-white/20"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        selected ? "border-[#ffb7d5] bg-[#ffb7d5]" : "border-white/25"
                      }`}
                    >
                      {selected ? <span className="h-1.5 w-1.5 rounded-full bg-[#1a0814]" /> : null}
                    </span>
                    <span>
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold tracking-wide ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                      <span className="mt-2 block text-sm text-white/65">{meta.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {step === 1 ? (
            <div className="space-y-3">
              <p className="text-sm text-white/55">Objetivo do projeto</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {COSPLAY_PROJECT_OBJECTIVES.map((objective) => {
                  const meta = COSPLAY_PROJECT_OBJECTIVE_META[objective];
                  const selected = form.objective === objective;

                  return (
                    <button
                      key={objective}
                      type="button"
                      onClick={() => setForm((current) => ({ ...current, objective }))}
                      className={`flex min-h-[8.5rem] flex-col items-center justify-center gap-3 rounded-xl border p-4 text-center transition ${
                        selected ? `${meta.cardClass} ring-1 ring-white/15` : "border-white/10 bg-black/20 hover:border-white/20"
                      }`}
                    >
                      <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} aria-hidden />
                      <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wide ${meta.badgeClass}`}>
                        {meta.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="space-y-2">
              <label className="block text-sm text-white/55" htmlFor="wizard-character-name">
                Nome do personagem <span className="text-[#ffb7d5]">*</span>
              </label>
              <input
                id="wizard-character-name"
                className={cosplayInputClass}
                placeholder="Ex.: Columbina"
                value={form.characterName}
                onChange={(event) =>
                  setForm((current) => ({ ...current, characterName: capitalizeWords(event.target.value) }))
                }
                autoFocus
              />
            </div>
          ) : null}

          {step === 3 ? (
            <div className="space-y-2">
              <label className="block text-sm text-white/55" htmlFor="wizard-source-media">
                Mídia do personagem <span className="text-[#ffb7d5]">*</span>
              </label>
              <input
                id="wizard-source-media"
                className={cosplayInputClass}
                placeholder="Ex.: Genshin Impact, Honkai Star Rail..."
                value={form.sourceMedia}
                onChange={(event) =>
                  setForm((current) => ({ ...current, sourceMedia: capitalizeWords(event.target.value) }))
                }
                autoFocus
              />
              <p className="text-xs text-white/35">Franquia, jogo, filme, série ou qualquer origem do personagem.</p>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="space-y-2">
              <label className="block text-sm text-white/55" htmlFor="wizard-event-date">
                Data do evento <span className="text-white/35">(opcional)</span>
              </label>
              <input
                id="wizard-event-date"
                type="date"
                className={cosplayInputClass}
                value={form.eventDate}
                onChange={(event) => setForm((current) => ({ ...current, eventDate: event.target.value }))}
              />
              <p className="text-xs text-white/35">Deixe em branco se ainda não houver data definida.</p>
            </div>
          ) : null}

          {error ? <p className="mt-4 text-sm text-red-300/90">{error}</p> : null}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-white/8 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 0 || isPending}
            className="rounded-lg px-3 py-2 text-sm text-white/55 transition hover:bg-white/5 hover:text-white/80 disabled:opacity-40"
          >
            Voltar
          </button>
          <button
            type="button"
            onClick={goNext}
            disabled={isPending}
            className="rounded-xl border border-[#ffb7d5]/45 bg-[#ffb7d5]/20 px-5 py-2.5 text-sm font-semibold text-[#ffd6e7] transition hover:bg-[#ffb7d5]/30 disabled:opacity-50"
          >
            {isPending ? "Criando..." : step === STEPS.length - 1 ? "Criar projeto" : "Continuar"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
