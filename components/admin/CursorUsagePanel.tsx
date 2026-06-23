"use client";

import { useState, useTransition } from "react";
import { UsageLevelBar } from "@/components/admin/UsageLevelBar";
import { formatCursorPercent } from "@/lib/admin/cursorUsage";
import { updateCursorComposerUsageAction } from "@/services/adminActions";

const BTN =
  "rounded-xl border border-foreground/10 bg-surface px-4 py-2.5 text-sm text-foreground/70 transition duration-200 hover:border-accent hover:text-foreground hover:shadow-[0_0_28px_color-mix(in_srgb,var(--accent)_55%,transparent),0_0_12px_color-mix(in_srgb,var(--accent)_35%,transparent)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-foreground/10 disabled:hover:text-foreground/70 disabled:hover:shadow-none";

type CursorUsagePanelProps = {
  usedPercent: number;
};

export function CursorUsagePanel({ usedPercent }: CursorUsagePanelProps) {
  const [usedInput, setUsedInput] = useState(String(Math.round(usedPercent)));
  const [savedUsedPercent, setSavedUsedPercent] = useState(usedPercent);
  const [editorOpen, setEditorOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function saveUsage() {
    setMessage("");
    setError("");

    startTransition(async () => {
      try {
        const parsed = Number(usedInput.trim().replace(",", "."));

        if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
          throw new Error("Informe a porcentagem do Composer (0 a 100).");
        }

        const capped = Math.min(parsed, 100);
        await updateCursorComposerUsageAction(String(Math.round(capped)));
        setSavedUsedPercent(capped);
        setUsedInput(String(Math.round(capped)));
        setMessage("Uso do Composer atualizado.");
      } catch (caughtError) {
        setError(caughtError instanceof Error ? caughtError.message : "Falha ao salvar.");
      }
    });
  }

  return (
    <UsageLevelBar
      label="Cursor Pro"
      used={savedUsedPercent}
      total={100}
      formatAmount={formatCursorPercent}
      summary="Auto + Composer do plano mensal"
      helper="Use só a linha Auto + Composer do Cursor — não o Total nem a API."
      warningMessage="Composer passou de 70% da cota mensal. Considere usar o Auto ou modelos mais leves."
      criticalMessage="Composer quase no limite. O Cursor pode restringir uso até o próximo ciclo."
      footer={
        <div className="rounded-xl border border-foreground/[0.06] bg-black/25">
          <button
            type="button"
            onClick={() => setEditorOpen((current) => !current)}
            aria-expanded={editorOpen}
            className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-xs text-foreground/55 transition hover:text-foreground/75"
          >
            <span>
              Atualizar uso manualmente
              <span className="mt-0.5 block text-[11px] text-foreground/30">
                Registrado: {formatCursorPercent(savedUsedPercent)}
              </span>
            </span>
            <span
              aria-hidden="true"
              className={`shrink-0 text-[10px] text-foreground/35 transition-transform duration-200 ${editorOpen ? "rotate-180" : ""}`}
            >
              ▼
            </span>
          </button>

          {editorOpen ? (
            <div className="space-y-3 border-t border-foreground/[0.06] px-3 py-3">
              <p className="text-[11px] leading-relaxed text-foreground/40">
                No Cursor, abra o detalhe do uso e copie só a linha{" "}
                <span className="text-foreground/55">Auto + Composer</span> (ex.: 61%). Ignore Total e API.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <label className="block flex-1 text-xs text-foreground/50">
                  Auto + Composer (%)
                  <input
                    value={usedInput}
                    onChange={(event) => setUsedInput(event.target.value)}
                    inputMode="decimal"
                    placeholder="Ex.: 61"
                    className="orange-focus mt-1.5 w-full rounded-xl border border-foreground/10 bg-black/30 px-3 py-2 text-sm text-foreground"
                  />
                </label>
                <button type="button" disabled={isPending} onClick={saveUsage} className={`${BTN} w-full sm:w-auto`}>
                  Salvar uso
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2 text-[11px] text-foreground/35">
                <a
                  href="https://cursor.com/dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[var(--accent-bright)] transition hover:text-[color-mix(in_srgb,var(--accent-bright)_70%,var(--foreground))]"
                >
                  Abrir dashboard Cursor →
                </a>
              </div>
              {message ? <p className="text-xs text-success">{message}</p> : null}
              {error ? <p className="text-xs text-error">{error}</p> : null}
            </div>
          ) : null}
        </div>
      }
    />
  );
}
