"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, useTransition } from "react";
import { cosplayerToSlug } from "@/lib/photos/cosplayer";
import { collaboratorSlugToFolderId } from "@/collaborator/shared/slugToFolderId";
import { isSayuriLlyCosplayerSlug } from "@/collaborator/cosplayers/sayuri_lly/isSayuriLlyCosplayerSlug";
import { ASSIGNABLE_THEMES } from "@/lib/themes/catalog";
import type { CosplayerCardEntry } from "@/lib/admin/cosplayerCardOrder";
import "./admin-cosplayers.css";

type AdminCollaboratorCosplayersPanelProps = {
  entries: CosplayerCardEntry[];
  initialCollaboratorSlugs: string[];
  initialThemeBySlug: Record<string, string | null>;
  initialCustomFolderIds: string[];
};

const DEFAULT_THEME_VALUE = "__default__";

function resolveCustomFolderId(slug: string, cosplayer: string, customFolderIds: Set<string>) {
  const candidates = [collaboratorSlugToFolderId(slug), collaboratorSlugToFolderId(cosplayer), collaboratorSlugToFolderId(cosplayerToSlug(cosplayer))];

  for (const folderId of candidates) {
    if (customFolderIds.has(folderId)) {
      return folderId;
    }
  }

  return collaboratorSlugToFolderId(slug);
}

type PanelNotice = {
  tone: "success" | "error";
  title: string;
  description?: string;
};

function PanelNoticeBanner({
  notice,
  onDismiss,
  className = ""
}: {
  notice: PanelNotice;
  onDismiss?: () => void;
  className?: string;
}) {
  const isSuccess = notice.tone === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={`mb-4 rounded-2xl border px-4 py-3 ${className} ${
        isSuccess
          ? "border-emerald-400/25 bg-emerald-500/[0.08]"
          : "border-red-400/25 bg-red-500/[0.08]"
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black ${
            isSuccess ? "bg-emerald-500/20 text-emerald-100" : "bg-red-500/20 text-red-100"
          }`}
        >
          {isSuccess ? "✓" : "!"}
        </span>

        <div className="min-w-0 flex-1">
          <p
            className={`text-[10px] font-black uppercase tracking-[0.18em] ${
              isSuccess ? "text-emerald-200/80" : "text-red-200/80"
            }`}
          >
            {isSuccess ? "Sucesso" : "Falha"}
          </p>
          <p className={`mt-1 text-sm font-semibold ${isSuccess ? "text-emerald-50" : "text-red-50"}`}>
            {notice.title}
          </p>
          {notice.description ? (
            <p className={`mt-1 text-xs leading-relaxed ${isSuccess ? "text-emerald-100/70" : "text-red-100/70"}`}>
              {notice.description}
            </p>
          ) : null}
        </div>

        {onDismiss ? (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fechar aviso"
            className="shrink-0 rounded-lg px-2 py-1 text-xs text-white/45 transition hover:bg-white/5 hover:text-white/75"
          >
            ✕
          </button>
        ) : null}
      </div>
    </div>
  );
}

function CopyPathButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);

  async function copyPath() {
    try {
      await navigator.clipboard.writeText(path);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copyPath()}
      title={copied ? "Copiado!" : `Copiar ${path}`}
      aria-label={copied ? "Caminho copiado" : `Copiar ${path}`}
      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.04] text-white/45 transition hover:border-[#ff6600]/35 hover:bg-[#ff6600]/10 hover:text-[#ff9a3d] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff6600]/40"
    >
      {copied ? (
        <span className="text-[10px] font-bold text-emerald-300/90">✓</span>
      ) : (
        <CopyIcon className="h-3 w-3" />
      )}
    </button>
  );
}

function CollaboratorFolderHint({ folderId, isCustom }: { folderId: string; isCustom: boolean }) {
  const path = isCustom ? `collaborator/cosplayers/${folderId}/` : "collaborator/cosplayers/_default/";

  return (
    <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-white/8 bg-black/20 px-2.5 py-1.5">
      <FolderIcon className={`h-3.5 w-3.5 shrink-0 ${isCustom ? "text-[#ff9a3d]/90" : "text-white/35"}`} />
      <span
        className={`min-w-0 flex-1 truncate font-mono text-[10px] ${isCustom ? "text-[#ff9a3d]/90" : "text-white/45"}`}
        title={path}
      >
        {path}
      </span>
      <CopyPathButton path={path} />
    </div>
  );
}

function FolderIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4l2 2h7A1.5 1.5 0 0 1 19 9.5v8A1.5 1.5 0 0 1 17.5 19h-13A1.5 1.5 0 0 1 3 17.5z" />
    </svg>
  );
}

function StarIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2.6l2.7 5.9 6.4.7-4.8 4.3 1.3 6.3L12 17.9 6.4 19.8l1.3-6.3L2.9 9.2l6.4-.7z" />
    </svg>
  );
}

function HeartIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 21s-7.4-4.6-10-9.3C.4 8.4 2 4.7 5.5 4.5c2-.1 3.5 1 4.5 2.4 1-1.4 2.5-2.5 4.5-2.4 3.5.2 5.1 3.9 3.5 7.2C19.4 16.4 12 21 12 21z" />
    </svg>
  );
}

function SearchIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.2-3.2" />
    </svg>
  );
}

function CopyIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <rect x="5.25" y="5.25" width="7.5" height="7.5" rx="1.25" />
      <path d="M4.75 10.75H3.75a1.25 1.25 0 0 1-1.25-1.25V3.75A1.25 1.25 0 0 1 3.75 2.5h5.75a1.25 1.25 0 0 1 1.25 1.25v1" />
    </svg>
  );
}

export function AdminCollaboratorCosplayersPanel({
  entries,
  initialCollaboratorSlugs,
  initialThemeBySlug,
  initialCustomFolderIds
}: AdminCollaboratorCosplayersPanelProps) {
  const [collaboratorSlugs, setCollaboratorSlugs] = useState(() => new Set(initialCollaboratorSlugs));
  const [themeBySlug, setThemeBySlug] = useState<Record<string, string | null>>(() => ({ ...initialThemeBySlug }));
  const [themingSlug, setThemingSlug] = useState<string | null>(null);
  const [customFolderIds, setCustomFolderIds] = useState(() => new Set(initialCustomFolderIds));
  const [notice, setNotice] = useState<PanelNotice | null>(null);
  const [deleteNotice, setDeleteNotice] = useState<PanelNotice | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const [creatingFolderSlug, setCreatingFolderSlug] = useState<string | null>(null);
  const [deletingFolderSlug, setDeletingFolderSlug] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    slug: string;
    folderId: string;
    cosplayer: string;
  } | null>(null);

  useEffect(() => {
    void fetch("/api/admin/collaborator-cosplayers", { credentials: "same-origin" })
      .then((response) => response.json())
      .then((payload: { customFolderIds?: string[]; themeBySlug?: Record<string, string | null> }) => {
        if (payload.customFolderIds) {
          setCustomFolderIds(new Set(payload.customFolderIds));
        }
        if (payload.themeBySlug) {
          setThemeBySlug(payload.themeBySlug);
        }
      })
      .catch(() => undefined);
  }, []);

  const eligibleEntries = useMemo(
    () => entries.filter((entry) => entry.highlight === "default"),
    [entries]
  );

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = query
      ? eligibleEntries.filter((entry) => entry.cosplayer.toLowerCase().includes(query))
      : eligibleEntries;

    return [...filtered].sort((left, right) => {
      const leftIsCollaborator = collaboratorSlugs.has(left.slug);
      const rightIsCollaborator = collaboratorSlugs.has(right.slug);

      if (leftIsCollaborator !== rightIsCollaborator) {
        return leftIsCollaborator ? -1 : 1;
      }

      return left.cosplayer.localeCompare(right.cosplayer, "pt-BR", { sensitivity: "base" });
    });
  }, [eligibleEntries, searchQuery, collaboratorSlugs]);

  const collaboratorCount = useMemo(
    () => eligibleEntries.filter((entry) => collaboratorSlugs.has(entry.slug)).length,
    [eligibleEntries, collaboratorSlugs]
  );

  function getCustomFolderId(entry: CosplayerCardEntry) {
    return resolveCustomFolderId(entry.slug, entry.cosplayer, customFolderIds);
  }

  function isCustomFolder(entry: CosplayerCardEntry) {
    return customFolderIds.has(getCustomFolderId(entry));
  }

  function showNotice(nextNotice: PanelNotice) {
    setNotice(nextNotice);
  }

  function toggleCollaborator(slug: string, enabled: boolean) {
    setNotice(null);
    startTransition(async () => {
      const response = await fetch("/api/admin/collaborator-cosplayers", {
        method: "PUT",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, enabled })
      });

      const payload = (await response.json()) as {
        slugs?: string[];
        customFolderIds?: string[];
        themeBySlug?: Record<string, string | null>;
        error?: string;
      };

      if (!response.ok) {
        showNotice({
          tone: "error",
          title: "Não foi possível atualizar Colaborador.",
          description: payload.error
        });
        return;
      }

      setCollaboratorSlugs(new Set(payload.slugs ?? []));
      if (payload.customFolderIds) {
        setCustomFolderIds(new Set(payload.customFolderIds));
      }
      if (payload.themeBySlug) {
        setThemeBySlug(payload.themeBySlug);
      }
      showNotice({
        tone: "success",
        title: enabled ? "Perfil Colaborador ativado." : "Colaborador removido.",
        description: enabled ? "O cosplayer agora usa o card Colaborador no perfil público." : undefined
      });
    });
  }

  function changeTheme(slug: string, themeValue: string) {
    const themeId = themeValue === DEFAULT_THEME_VALUE ? null : themeValue;
    setNotice(null);
    setThemingSlug(slug);
    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/collaborator-cosplayers", {
          method: "PUT",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug, themeId })
        });

        const payload = (await response.json()) as {
          themeBySlug?: Record<string, string | null>;
          error?: string;
        };

        setThemingSlug(null);

        if (!response.ok) {
          showNotice({
            tone: "error",
            title: "Não foi possível atribuir o tema.",
            description: payload.error ?? "Tente novamente em instantes."
          });
          return;
        }

        if (payload.themeBySlug) {
          setThemeBySlug(payload.themeBySlug);
        } else {
          setThemeBySlug((current) => ({ ...current, [slug]: themeId }));
        }

        const themeName = ASSIGNABLE_THEMES.find((theme) => theme.id === themeId)?.name;
        showNotice({
          tone: "success",
          title: themeId ? `Tema ${themeName ?? themeId} atribuído.` : "Tema removido (card padrão).",
          description: "O perfil público resolve card, frame e preview a partir deste tema."
        });
      } catch {
        setThemingSlug(null);
        showNotice({
          tone: "error",
          title: "Não foi possível atribuir o tema.",
          description: "Erro de conexão. Verifique a rede e tente novamente."
        });
      }
    });
  }

  function createCustomFolder(slug: string) {
    setNotice(null);
    setCreatingFolderSlug(slug);
    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/collaborator-cosplayers/custom-folder", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug })
        });

        const payload = (await response.json()) as {
          folderId?: string;
          customFolderIds?: string[];
          synced?: boolean;
          error?: string;
        };

        setCreatingFolderSlug(null);

        if (!response.ok) {
          showNotice({
            tone: "error",
            title: "Não foi possível criar a pasta.",
            description: payload.error ?? "Tente novamente em instantes."
          });
          return;
        }

        if (payload.customFolderIds) {
          setCustomFolderIds(new Set(payload.customFolderIds));
        }

        const folderPath = `collaborator/cosplayers/${payload.folderId ?? collaboratorSlugToFolderId(slug)}/`;

        showNotice({
          tone: "success",
          title: payload.synced ? "Pasta sincronizada com sucesso." : "Pasta criada com sucesso.",
          description: payload.synced
            ? `${folderPath} já existia e foi vinculada ao painel.`
            : `${folderPath} foi gerada a partir do template _default. Edite o card no código.`
        });
      } catch {
        setCreatingFolderSlug(null);
        showNotice({
          tone: "error",
          title: "Não foi possível criar a pasta.",
          description: "Erro de conexão. Verifique a rede e tente novamente."
        });
      }
    });
  }

  function requestDeleteCustomFolder(entry: CosplayerCardEntry) {
    setNotice(null);
    setDeleteNotice(null);
    setPendingDelete({
      slug: entry.slug,
      folderId: getCustomFolderId(entry),
      cosplayer: entry.cosplayer
    });
  }

  function cancelDeleteCustomFolder() {
    if (deletingFolderSlug) {
      return;
    }

    setPendingDelete(null);
    setDeleteNotice(null);
  }

  function confirmDeleteCustomFolder() {
    if (!pendingDelete) {
      return;
    }

    const { slug, folderId } = pendingDelete;

    setNotice(null);
    setDeleteNotice(null);
    setDeletingFolderSlug(slug);
    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/collaborator-cosplayers/custom-folder", {
          method: "DELETE",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug })
        });

        const payload = (await response.json()) as {
          folderId?: string;
          customFolderIds?: string[];
          error?: string;
        };

        setDeletingFolderSlug(null);

        if (!response.ok) {
          setDeleteNotice({
            tone: "error",
            title: "Não foi possível apagar a pasta.",
            description: payload.error ?? "Tente novamente em instantes."
          });
          return;
        }

        setPendingDelete(null);

        if (payload.customFolderIds) {
          setCustomFolderIds(new Set(payload.customFolderIds));
        }

        const folderPath = `collaborator/cosplayers/${payload.folderId ?? folderId}/`;

        showNotice({
          tone: "success",
          title: "Pasta removida com sucesso.",
          description: `${folderPath} foi apagada. O perfil continua Colaborador usando collaborator/cosplayers/_default/.`
        });
      } catch {
        setDeletingFolderSlug(null);
        setDeleteNotice({
          tone: "error",
          title: "Não foi possível apagar a pasta.",
          description: "Erro de conexão. Verifique a rede e tente novamente."
        });
      }
    });
  }

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.015] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <span
            aria-hidden
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#ff6600]/30 bg-[#ff6600]/10 text-[#ff9a3d]"
          >
            <StarIcon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-black uppercase tracking-[0.14em] text-white/55">
              {collaboratorCount} perfil{collaboratorCount === 1 ? "" : "s"} Colaborador
            </p>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-white/40">
              Aparecem primeiro. Novos usam{" "}
              <span className="font-mono text-[#ff9a3d]/85">collaborator/cosplayers/_default/</span>.
            </p>
          </div>
        </div>

        <label className="relative block w-full sm:w-72 sm:shrink-0">
          <span className="sr-only">Buscar cosplayer pelo nome</span>
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Buscar pelo nome..."
            className="w-full rounded-xl border border-white/10 bg-[#0d0d0d] py-2.5 pl-9 pr-3 text-sm text-white placeholder:text-white/30 outline-none transition focus:border-[#ff6600]/40 focus:ring-1 focus:ring-[#ff6600]/25"
          />
        </label>
      </div>

      {pendingDelete ? (
        <div
          role="alertdialog"
          aria-labelledby="collaborator-delete-folder-title"
          aria-describedby="collaborator-delete-folder-description"
          className="mb-4 rounded-2xl border border-red-400/25 bg-red-500/[0.08] px-4 py-4"
        >
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-red-200/70">Confirmar exclusão</p>
          <h3 id="collaborator-delete-folder-title" className="mt-2 font-display text-base font-black uppercase tracking-[0.08em] text-white sm:text-lg">
            Apagar pasta de {pendingDelete.cosplayer}?
          </h3>
          <p id="collaborator-delete-folder-description" className="mt-2 text-xs leading-relaxed text-white/55 sm:text-sm">
            A pasta{" "}
            <span className="font-semibold text-[#ff9a3d]/90">collaborator/cosplayers/{pendingDelete.folderId}/</span> será
            removida. Os arquivos do card custom serão apagados. O perfil continua Colaborador usando o template{" "}
            <span className="text-white/70">collaborator/cosplayers/_default/</span>.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={Boolean(deletingFolderSlug)}
              onClick={cancelDeleteCustomFolder}
              className="rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.12em] text-white/60 transition hover:border-white/25 hover:text-white disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={Boolean(deletingFolderSlug)}
              onClick={confirmDeleteCustomFolder}
              className="rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.12em] text-red-100 transition hover:bg-red-500/22 disabled:opacity-50"
            >
              {deletingFolderSlug ? "Apagando..." : "Sim, apagar pasta"}
            </button>
          </div>

          {deleteNotice ? (
            <div className="mt-4">
              <PanelNoticeBanner notice={deleteNotice} className="mb-0" onDismiss={() => setDeleteNotice(null)} />
            </div>
          ) : null}
        </div>
      ) : null}

      {notice ? <PanelNoticeBanner notice={notice} onDismiss={() => setNotice(null)} /> : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filteredEntries.length ? (
          filteredEntries.map((entry) => {
            const isCollaborator = collaboratorSlugs.has(entry.slug);
            const isSayuri = isCollaborator && isSayuriLlyCosplayerSlug(entry.slug);
            const customFolderId = getCustomFolderId(entry);
            const isCustom = isCustomFolder(entry);
            const isCreatingFolder = creatingFolderSlug === entry.slug;
            const isDeletingFolder = deletingFolderSlug === entry.slug;
            const currentTheme = themeBySlug[entry.slug] ?? null;
            const currentThemeMeta = ASSIGNABLE_THEMES.find((theme) => theme.id === currentTheme) ?? null;
            const isTheming = themingSlug === entry.slug;

            return (
              <article
                key={entry.id}
                className={`cosp-mgmt p-3.5 ${
                  isSayuri ? "cosp-mgmt--sayuri" : isCollaborator ? "cosp-mgmt--collaborator" : ""
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10">
                    {entry.cover_url ? (
                      <Image
                        src={entry.cover_url}
                        alt={entry.cosplayer}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs font-black text-white/30">
                        C
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3
                      className="truncate font-display text-sm font-black text-white sm:text-base"
                      title={entry.cosplayer}
                    >
                      {entry.cosplayer}
                    </h3>
                    <p className="mt-0.5 text-xs text-white/45">{entry.photo_count} fotos</p>
                  </div>

                  {isSayuri ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#fb7185]/40 bg-[#fb7185]/12 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.1em] text-[#ffc2d6]">
                      <HeartIcon className="h-3 w-3 text-[#fb7185]" />
                      Namorada
                    </span>
                  ) : isCollaborator ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#ff6600]/35 bg-[#ff6600]/12 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.1em] text-[#ff9a3d]">
                      <StarIcon className="h-3 w-3" />
                      Colab
                    </span>
                  ) : null}
                </div>

                {isCollaborator ? (
                  <>
                    <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
                      <label className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-white/45">
                          <span
                            aria-hidden
                            className="inline-block h-2.5 w-2.5 rounded-full"
                            style={{ background: currentThemeMeta?.accent ?? "rgba(255,255,255,0.2)" }}
                          />
                          Tema
                        </span>
                        <select
                          value={currentTheme ?? DEFAULT_THEME_VALUE}
                          disabled={isPending || isTheming}
                          onChange={(event) => changeTheme(entry.slug, event.target.value)}
                          className="min-w-0 flex-1 rounded-lg border border-white/12 bg-[#0d0d0d] px-2.5 py-2 text-xs font-semibold text-white outline-none transition focus:border-[#ff6600]/40 focus:ring-1 focus:ring-[#ff6600]/25 disabled:opacity-50"
                        >
                          <option value={DEFAULT_THEME_VALUE}>Padrão (_default)</option>
                          {ASSIGNABLE_THEMES.map((theme) => (
                            <option key={theme.id} value={theme.id}>
                              {theme.emoji} {theme.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <CollaboratorFolderHint folderId={customFolderId} isCustom={isCustom} />
                  </>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => toggleCollaborator(entry.slug, !isCollaborator)}
                    className={`min-w-[9rem] flex-1 rounded-xl px-3 py-2.5 text-[10px] font-black uppercase tracking-[0.14em] transition disabled:opacity-50 ${
                      isCollaborator
                        ? "border border-white/12 bg-white/[0.04] text-white/55 hover:border-red-400/30 hover:text-red-200/85"
                        : "border border-[#ff6600]/35 bg-[#ff6600]/15 text-[#ff9a3d] hover:bg-[#ff6600]/22"
                    }`}
                  >
                    {isCollaborator ? "Remover Colaborador" : "Tornar Colaborador"}
                  </button>

                  {isCollaborator && !isCustom ? (
                    <button
                      type="button"
                      disabled={isPending || isCreatingFolder}
                      onClick={() => createCustomFolder(entry.slug)}
                      title="Gera collaborator/cosplayers/nome_cosplayer/ a partir do template"
                      className="shrink-0 rounded-xl border border-[#ff6600]/30 bg-[#ff6600]/10 px-3 py-2.5 text-[10px] font-black uppercase tracking-[0.12em] text-[#ff9a3d] transition hover:bg-[#ff6600]/18 disabled:opacity-50"
                    >
                      {isCreatingFolder ? "..." : "Pasta própria"}
                    </button>
                  ) : null}

                  {isCollaborator && isCustom ? (
                    <button
                      type="button"
                      disabled={isPending || isDeletingFolder}
                      onClick={() => requestDeleteCustomFolder(entry)}
                      title={`Remove collaborator/cosplayers/${customFolderId}/`}
                      className={`shrink-0 rounded-xl border px-3 py-2.5 text-[10px] font-black uppercase tracking-[0.12em] transition disabled:opacity-50 ${
                        pendingDelete?.slug === entry.slug
                          ? "border-red-300/40 bg-red-500/20 text-red-100"
                          : "border-red-400/25 bg-red-500/10 text-red-200/85 hover:bg-red-500/16"
                      }`}
                    >
                      {isDeletingFolder ? "..." : "Apagar pasta"}
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })
        ) : searchQuery.trim() ? (
          <p className="col-span-full rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-8 text-center text-sm text-white/45">
            Nenhum cosplayer encontrado para &ldquo;{searchQuery.trim()}&rdquo;.
          </p>
        ) : null}
      </div>
    </div>
  );
}
