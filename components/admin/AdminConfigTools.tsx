"use client";

import { useEffect, useState } from "react";
import { AdminHelpTip } from "@/components/admin/AdminHelpTip";
import { AdminPanel, AdminSectionHeader } from "@/components/admin/AdminPanel";
import { PUBLIC_SITE_ISR_SECONDS } from "@/lib/cache/constants";

const BTN =
  "rounded-xl border border-foreground/10 bg-surface px-4 py-2.5 text-sm text-foreground/70 transition duration-200 hover:border-accent hover:text-foreground hover:shadow-[0_0_28px_color-mix(in_srgb,var(--accent)_55%,transparent),0_0_12px_color-mix(in_srgb,var(--accent)_35%,transparent)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-foreground/10 disabled:hover:text-foreground/70 disabled:hover:shadow-none";

type ActionFeedback = { kind: "success" | "error" | "warning"; message: string };

function ActionFeedbackMessage({ feedback }: { feedback: ActionFeedback | null }) {
  if (!feedback) {
    return null;
  }

  const toneClass =
    feedback.kind === "success"
      ? "border-success/20 bg-success/10 text-success"
      : feedback.kind === "warning"
        ? "border-warning/25 bg-warning/10 text-warning"
        : "border-error/30 bg-error/10 text-error";

  return (
    <p className={`rounded-xl border px-3 py-2 text-xs leading-relaxed ${toneClass}`} role="status">
      {feedback.message}
    </p>
  );
}

export function AdminConfigTools() {
  const [previewPending, setPreviewPending] = useState<number | null>(null);
  const [previewBatchSize, setPreviewBatchSize] = useState(50);
  const [isBackfillPending, setIsBackfillPending] = useState(false);
  const [backfillFeedback, setBackfillFeedback] = useState<ActionFeedback | null>(null);

  function refreshPreviewStats() {
    void fetch("/api/admin/backfill-previews", { credentials: "same-origin" })
      .then(async (response) => {
        if (!response.ok) {
          return;
        }

        const data = (await response.json()) as { pending?: number; batchSize?: number };
        setPreviewPending(typeof data.pending === "number" ? data.pending : 0);
        setPreviewBatchSize(typeof data.batchSize === "number" ? data.batchSize : 50);
      })
      .catch(() => setPreviewPending(null));
  }

  useEffect(() => {
    refreshPreviewStats();
  }, []);

  return (
    <AdminPanel>
      <AdminSectionHeader
        title="Manutenção"
        description="Cache automático do site, fallback de preview e otimização pontual do acervo antigo."
      />
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-foreground/35">Cache</p>
                <AdminHelpTip title="Cache automático">
                  <p>
                    O site público atualiza sozinho quando você salva algo no admin — upload, edição, vitrine, álbuns e
                    tags.
                  </p>
                  <p className="text-foreground/45">
                    Além disso, as páginas renovam automaticamente a cada ~{PUBLIC_SITE_ISR_SECONDS} segundos se alguém
                    visitar. Não precisa clicar em nada.
                  </p>
                </AdminHelpTip>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-foreground/45">
                Ativo automaticamente. Uploads e edições pelo admin já invalidam o cache na hora; visitantes também
                recebem versão nova em até ~{PUBLIC_SITE_ISR_SECONDS}s.
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-success/25 bg-success/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-success">
              Ativo
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-foreground/8 pt-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-foreground/35">Fallback de preview</p>
                <AdminHelpTip title="Fallback de preview">
                  <p>
                    Quando o preview HD de uma foto não abre (link quebrado, arquivo apagado no B2 ou upload incompleto), a
                    galeria tenta carregar automaticamente a foto original.
                  </p>
                  <p className="text-foreground/45">
                    Isso evita cards quebrados em álbuns como AGXP enquanto o acervo legado não é reprocessado. Não
                    substitui corrigir o arquivo — use “Otimizar fotos antigas” quando houver pendências.
                  </p>
                </AdminHelpTip>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-foreground/45">
                Ativo na vitrine, álbuns e favoritos. Se o preview falhar, a imagem original é usada na hora.
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-success/25 bg-success/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-success">
              Ativo
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-foreground/8 pt-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-foreground/35">Acervo legado</p>
                {previewPending === 0 ? (
                  <AdminHelpTip title="Otimizar fotos antigas">
                    <p>
                      Gera previews HD separados para fotos antigas que ainda usam só o arquivo original. Uploads novos
                      já fazem isso automaticamente.
                    </p>
                    <p className="text-foreground/45">
                      Só use se o acervo tiver pendências. Processa em lotes — pode clicar várias vezes, sem pressa.
                    </p>
                  </AdminHelpTip>
                ) : null}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-foreground/45">
                Uploads novos já geram preview HD automaticamente. Só use isto para fotos antigas sem preview separado do
                original.
              </p>
            </div>
            {previewPending === 0 ? (
              <span className="shrink-0 rounded-full border border-success/25 bg-success/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-success">
                Em dia
              </span>
            ) : null}
          </div>

          {previewPending === null ? (
            <p className="text-[11px] text-foreground/35">Verificando acervo...</p>
          ) : previewPending === 0 ? (
            <p className="text-[11px] leading-relaxed text-foreground/35">
              Nenhuma foto pendente. Pode ignorar esta seção — a vitrine já usa preview HD.
            </p>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isBackfillPending}
                  onClick={() => {
                    setBackfillFeedback(null);

                    void (async () => {
                      setIsBackfillPending(true);

                      try {
                        const response = await fetch(`/api/admin/backfill-previews?limit=${previewBatchSize}`, {
                          method: "POST",
                          credentials: "same-origin"
                        });

                        if (!response.ok) {
                          const data = (await response.json()) as { error?: string };
                          throw new Error(data.error ?? "Backfill falhou.");
                        }

                        const summary = (await response.json()) as {
                          success?: number;
                          failed?: number;
                          remaining?: number;
                        };

                        refreshPreviewStats();

                        const success = summary.success ?? 0;
                        const failed = summary.failed ?? 0;
                        const remaining = summary.remaining ?? 0;

                        if (failed > 0 && success === 0) {
                          setBackfillFeedback({
                            kind: "error",
                            message: `Nenhuma foto otimizada — ${failed} falha${failed === 1 ? "" : "s"}. Tente de novo em instantes.${remaining > 0 ? ` Ainda restam ${remaining}.` : ""}`
                          });
                        } else if (failed > 0) {
                          setBackfillFeedback({
                            kind: "warning",
                            message: `${success} foto${success === 1 ? "" : "s"} otimizada${success === 1 ? "" : "s"}, ${failed} falha${failed === 1 ? "" : "s"}.${remaining > 0 ? ` Restam ${remaining} — clique de novo quando quiser.` : ""}`
                          });
                        } else if (success > 0) {
                          setBackfillFeedback({
                            kind: "success",
                            message: `${success} foto${success === 1 ? "" : "s"} otimizada${success === 1 ? "" : "s"}.${remaining > 0 ? ` Restam ${remaining} — clique de novo quando quiser.` : " Acervo legado concluído."}`
                          });
                        } else {
                          setBackfillFeedback({
                            kind: "success",
                            message: "Nenhuma foto pendente — acervo já está em dia."
                          });
                        }
                      } catch (caughtError) {
                        setBackfillFeedback({
                          kind: "error",
                          message: caughtError instanceof Error ? caughtError.message : "Falha na operação."
                        });
                      } finally {
                        setIsBackfillPending(false);
                      }
                    })();
                  }}
                  className={`${BTN} flex flex-1 items-center justify-center gap-2`}
                >
                  {isBackfillPending ? (
                    <>
                      <span
                        className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-foreground/20 border-t-accent"
                        aria-hidden
                      />
                      Otimizando fotos...
                    </>
                  ) : (
                    `Otimizar fotos antigas (${previewPending})`
                  )}
                </button>
                <AdminHelpTip title="Otimizar fotos antigas">
                  <p>
                    Gera previews HD separados para fotos antigas que ainda usam só o arquivo original. Uploads novos já
                    fazem isso automaticamente.
                  </p>
                  <p className="text-foreground/45">
                    Processa até {previewBatchSize} fotos por clique. Pode repetir aos poucos até zerar as pendências.
                  </p>
                </AdminHelpTip>
              </div>
              {isBackfillPending ? (
                <p className="text-[11px] leading-relaxed text-foreground/50" role="status">
                  Gerando previews HD — pode levar alguns minutos. Não feche esta página.
                </p>
              ) : (
                <p className="text-[11px] leading-relaxed text-foreground/35">
                  Opcional. Processa até {previewBatchSize} por clique — pode ir clicando aos poucos, sem pressa.
                </p>
              )}
              <ActionFeedbackMessage feedback={backfillFeedback} />
            </>
          )}
        </div>
      </div>
    </AdminPanel>
  );
}
