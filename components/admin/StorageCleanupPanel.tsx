"use client";

import { useMemo, useState, useTransition } from "react";
import type { StorageAuditEntry, StorageAuditReport } from "@/lib/b2/storageAudit";

const BTN =
  "rounded-xl border border-foreground/10 bg-surface px-4 py-2.5 text-sm text-foreground/70 transition duration-200 hover:border-accent hover:text-foreground hover:shadow-[0_0_28px_color-mix(in_srgb,var(--accent)_55%,transparent),0_0_12px_color-mix(in_srgb,var(--accent)_35%,transparent)] disabled:cursor-not-allowed disabled:opacity-40";

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function StorageCleanupPanel() {
  const [report, setReport] = useState<StorageAuditReport | null>(null);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const [orphansOnly, setOrphansOnly] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [previewResult, setPreviewResult] = useState<{ bytesEstimate: number; selected: number } | null>(null);
  const [isPending, startTransition] = useTransition();

  const visibleEntries = useMemo(() => {
    if (!report) {
      return [];
    }

    return orphansOnly
      ? report.entries.filter((entry) => entry.deletionCandidate)
      : report.entries;
  }, [orphansOnly, report]);

  const selectedBytes = useMemo(() => {
    if (!report) {
      return 0;
    }

    return report.entries
      .filter((entry) => selected.has(entry.fileName))
      .reduce((sum, entry) => sum + entry.bytes, 0);
  }, [report, selected]);

  function scanStorage() {
    setMessage("");
    setError("");
    setPreviewResult(null);
    setConfirmText("");

    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/storage-audit?limit=1000", {
          credentials: "same-origin"
        });

        if (!response.ok) {
          const data = (await response.json()) as { error?: string };
          throw new Error(data.error ?? "Falha ao auditar armazenamento.");
        }

        const data = (await response.json()) as StorageAuditReport;
        setReport(data);
        setSelected(new Set());
        setMessage(`Varredura concluída em ${new Date(data.scannedAt).toLocaleString("pt-BR")}.`);
      } catch (caughtError) {
        setError(caughtError instanceof Error ? caughtError.message : "Falha ao auditar.");
      }
    });
  }

  function toggleSelection(fileName: string) {
    setSelected((current) => {
      const next = new Set(current);

      if (next.has(fileName)) {
        next.delete(fileName);
      } else {
        next.add(fileName);
      }

      return next;
    });
  }

  function selectAllOrphans() {
    setSelected(new Set(visibleEntries.filter((entry) => entry.deletionCandidate).map((entry) => entry.fileName)));
  }

  function clearSelection() {
    setSelected(new Set());
  }

  function runCleanup(dryRun: boolean) {
    setMessage("");
    setError("");

    const fileNames = [...selected];

    if (!fileNames.length) {
      setError("Selecione ao menos um arquivo órfão.");
      return;
    }

    if (!dryRun && confirmText.trim() !== "DELETE") {
      setError('Digite DELETE no campo de confirmação para remover os arquivos.');
      return;
    }

    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/storage-audit", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileNames,
            dryRun,
            confirmation: dryRun ? undefined : confirmText.trim()
          })
        });

        const data = (await response.json()) as {
          error?: string;
          dryRun?: boolean;
          bytesEstimate?: number;
          selected?: number;
          deleted?: string[];
          failed?: string[];
        };

        if (!response.ok) {
          throw new Error(data.error ?? "Falha na limpeza.");
        }

        if (data.dryRun) {
          setPreviewResult({
            bytesEstimate: data.bytesEstimate ?? 0,
            selected: data.selected ?? fileNames.length
          });
          setMessage(
            `Pré-visualização: ${data.selected ?? fileNames.length} arquivo(s), ${formatBytes(data.bytesEstimate ?? 0)} recuperáveis.`
          );
          return;
        }

        setPreviewResult(null);
        setConfirmText("");
        setSelected(new Set());
        setMessage(
          `Removidos ${data.deleted?.length ?? 0} arquivo(s).${
            data.failed?.length ? ` Falhas: ${data.failed.length}.` : ""
          }`
        );
        scanStorage();
      } catch (caughtError) {
        setError(caughtError instanceof Error ? caughtError.message : "Falha na limpeza.");
      }
    });
  }

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-black tracking-[0.08em] text-foreground">Armazenamento</h1>
        <p className="mt-2 text-sm text-foreground/45">
          Audite arquivos no Backblaze B2, identifique órfãos e recupere espaço com segurança.
        </p>
      </div>

      <div className="rounded-2xl border border-foreground/10 bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" disabled={isPending} onClick={scanStorage} className={BTN}>
            {isPending && !report ? "Escaneando..." : "Escanear armazenamento"}
          </button>
          <label className="flex items-center gap-2 text-xs text-foreground/50">
            <input
              type="checkbox"
              checked={orphansOnly}
              onChange={(event) => setOrphansOnly(event.target.checked)}
              className="accent-[var(--accent)]"
            />
            Mostrar apenas órfãos
          </label>
        </div>

        {report ? (
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label="Arquivos" value={String(report.totalFiles)} />
            <Metric label="Órfãos" value={String(report.orphanFiles)} />
            <Metric label="Recuperável" value={formatBytes(report.reclaimableBytes)} />
            <Metric label="Total" value={formatBytes(report.totalBytes)} />
          </div>
        ) : null}

        {report ? (
          <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-foreground/40">
            <span>Fotos: {report.byCategory.photos.orphans} órfãos</span>
            <span>Cosplay: {report.byCategory.cosplay.orphans} órfãos</span>
            <span>Thumbs legado: {report.byCategory.legacy_thumbnails.orphans} órfãos</span>
            <span>Pendentes: {report.byCategory.pending.orphans} órfãos</span>
          </div>
        ) : null}
      </div>

      {report ? (
        <div className="rounded-2xl border border-foreground/10 bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-foreground/8 px-4 py-3">
            <p className="text-xs text-foreground/45">
              {selected.size} selecionado(s) · {formatBytes(selectedBytes)}
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={BTN} onClick={selectAllOrphans}>
                Selecionar órfãos
              </button>
              <button type="button" className={BTN} onClick={clearSelection}>
                Limpar seleção
              </button>
            </div>
          </div>

          <div className="max-h-[28rem] overflow-auto">
            <table className="w-full text-left text-xs text-foreground/70">
              <thead className="sticky top-0 bg-surface text-[10px] uppercase tracking-[0.12em] text-foreground/35">
                <tr>
                  <th className="px-4 py-2"> </th>
                  <th className="px-2 py-2">Arquivo</th>
                  <th className="px-2 py-2">Tamanho</th>
                  <th className="px-2 py-2">Referência</th>
                  <th className="px-2 py-2">Origem</th>
                </tr>
              </thead>
              <tbody>
                {visibleEntries.map((entry) => (
                  <StorageRow
                    key={entry.fileName}
                    entry={entry}
                    checked={selected.has(entry.fileName)}
                    onToggle={() => toggleSelection(entry.fileName)}
                  />
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 border-t border-foreground/8 px-4 py-4">
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={isPending || !selected.size} onClick={() => runCleanup(true)} className={BTN}>
                Pré-visualizar exclusão (dry run)
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
              <label className="block text-xs text-foreground/50">
                Confirmação final — digite DELETE
                <input
                  value={confirmText}
                  onChange={(event) => setConfirmText(event.target.value)}
                  placeholder="DELETE"
                  className="orange-focus mt-1.5 w-full rounded-xl border border-foreground/10 bg-black/30 px-3 py-2 text-sm text-foreground"
                />
              </label>
              <button
                type="button"
                disabled={isPending || !selected.size || confirmText.trim() !== "DELETE"}
                onClick={() => runCleanup(false)}
                className={`${BTN} border-error/30 text-error hover:border-error`}
              >
                Excluir selecionados
              </button>
            </div>

            {previewResult ? (
              <p className="text-xs text-warning">
                Dry run: {previewResult.selected} arquivo(s), {formatBytes(previewResult.bytesEstimate)} seriam removidos.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {message ? <p className="text-xs text-success">{message}</p> : null}
      {error ? <p className="text-xs text-error">{error}</p> : null}

      <p className="text-[11px] leading-relaxed text-foreground/35">
        Supabase Storage não é usado para mídia desta plataforma. Toda auditoria cobre Backblaze B2 (`photos/` e `cosplay/`).
        Arquivos referenciados no banco nunca podem ser excluídos por esta ferramenta.
      </p>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-foreground/8 bg-black/20 px-3 py-3">
      <p className="text-[10px] font-black uppercase tracking-[0.14em] text-foreground/35">{label}</p>
      <p className="mt-1 text-lg font-semibold text-foreground">{value}</p>
    </div>
  );
}

function StorageRow({
  entry,
  checked,
  onToggle
}: {
  entry: StorageAuditEntry;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <tr className="border-t border-foreground/6 hover:bg-foreground/[0.02]">
      <td className="px-4 py-2">
        <input
          type="checkbox"
          checked={checked}
          disabled={!entry.deletionCandidate}
          onChange={onToggle}
          className="accent-[var(--accent)]"
        />
      </td>
      <td className="max-w-[16rem] truncate px-2 py-2 font-mono text-[11px]">{entry.fileName}</td>
      <td className="px-2 py-2">{formatBytes(entry.bytes)}</td>
      <td className="px-2 py-2">{entry.referenced ? "Sim" : "Não"}</td>
      <td className="max-w-[12rem] truncate px-2 py-2 text-foreground/45">{entry.sourceTable}</td>
    </tr>
  );
}
