"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { AdminNotificationItem } from "@/lib/types";

type NotificationsPayload = {
  notifications: AdminNotificationItem[];
  unreadCount: number;
};

function formatRelativeTime(value: string) {
  const diffMs = Date.now() - new Date(value).getTime();
  const minutes = Math.max(1, Math.floor(diffMs / 60000));

  if (minutes < 60) {
    return `há ${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `há ${hours} h`;
  }

  const days = Math.floor(hours / 24);
  return `há ${days} d`;
}

function formatNotificationPhotoTitle(title: string) {
  const trimmed = title.trim();

  if (!trimmed) {
    return "Foto sem título";
  }

  const withoutExtension = trimmed.replace(/\.[^.]+$/, "");
  const normalized = withoutExtension.replace(/_/g, " ").replace(/\s+/g, " ").trim();
  const cameraStyle = normalized.match(/^([A-Za-z][A-Za-z0-9]*)\s+\d{8}/);

  if (cameraStyle?.[1]) {
    const label = cameraStyle[1];
    return label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
  }

  if (normalized.length > 44) {
    return `${normalized.slice(0, 41)}…`;
  }

  return normalized;
}

function formatNotificationFileName(title: string) {
  const trimmed = title.trim();

  if (!trimmed) {
    return null;
  }

  return trimmed.length > 36 ? `${trimmed.slice(0, 33)}…` : trimmed;
}

function formatPagePathLabel(path: string) {
  if (path === "/") {
    return "Página inicial";
  }

  if (path.startsWith("/photo/")) {
    return "Página de foto";
  }

  if (path.startsWith("/collaborator/")) {
    return "Perfil Colaborador";
  }

  return path;
}

export function AdminNotifications() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isClearing, setIsClearing] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const loadNotifications = useCallback(async (markAllRead = false) => {
    if (markAllRead) {
      await fetch("/api/admin/download-notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ all: true })
      }).catch(() => undefined);
    }

    const response = await fetch("/api/admin/download-notifications?limit=20", { cache: "no-store" });

    if (!response.ok) {
      return;
    }

    const data = (await response.json()) as NotificationsPayload;
    setNotifications(data.notifications);
    setUnreadCount(data.unreadCount);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    const run = () => {
      void loadNotifications();
    };

    const idleWindow = window as Window & {
      requestIdleCallback?: (callback: IdleRequestCallback, options?: IdleRequestOptions) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    if (typeof idleWindow.requestIdleCallback === "function") {
      const idleId = idleWindow.requestIdleCallback(run, { timeout: 1500 });

      return () => {
        idleWindow.cancelIdleCallback?.(idleId);
      };
    }

    const timeout = window.setTimeout(run, 800);
    return () => window.clearTimeout(timeout);
  }, [loadNotifications]);

  useEffect(() => {
    const poll = () => {
      if (document.visibilityState !== "visible" || open) {
        return;
      }

      void loadNotifications();
    };

    const interval = window.setInterval(poll, 90_000);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && !open) {
        void loadNotifications();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [loadNotifications, open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    function handlePointerDown(event: MouseEvent) {
      if (!panelRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [open]);

  async function handleToggle() {
    const nextOpen = !open;
    setOpen(nextOpen);

    if (nextOpen) {
      await loadNotifications(true);
    }
  }

  async function handleClear() {
    if (!notifications.length || isClearing) {
      return;
    }

    setClearConfirmOpen(true);
  }

  async function confirmClearNotifications() {
    setIsClearing(true);

    try {
      const response = await fetch("/api/admin/download-notifications", { method: "DELETE" });

      if (!response.ok) {
        return;
      }

      const data = (await response.json()) as NotificationsPayload;
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
      setClearConfirmOpen(false);
    } finally {
      setIsClearing(false);
    }
  }

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => void handleToggle()}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-foreground/10 bg-surface text-foreground/55 transition hover:border-accent/40 hover:text-accent"
        aria-label="Notificações"
        aria-expanded={open}
      >
        <svg viewBox="0 0 24 24" className="h-[1.125rem] w-[1.125rem]" fill="none" aria-hidden="true">
          <path
            d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-black text-[var(--accent-ink)]">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-[calc(100%+0.6rem)] z-50 w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-2xl border border-foreground/10 bg-surface-elevated shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
          <div className="border-b border-foreground/10 px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display text-xs font-black uppercase tracking-[0.14em] text-foreground">Notificações</p>
                <p className="mt-1 text-[11px] text-foreground/40">Visitas ao site e downloads de fotos</p>
              </div>
              {notifications.length ? (
                <button
                  type="button"
                  onClick={() => void handleClear()}
                  disabled={isClearing}
                  className="shrink-0 rounded-full border border-foreground/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-foreground/55 transition hover:border-accent/35 hover:text-accent disabled:opacity-40"
                >
                  {isClearing ? "Limpando..." : "Limpar"}
                </button>
              ) : null}
            </div>
          </div>

          <div className="max-h-[min(24rem,60dvh)] overflow-y-auto admin-scroll-orange">
            {isLoading ? (
              <p className="px-4 py-6 text-sm text-foreground/35">Carregando...</p>
            ) : notifications.length ? (
              <ul className="space-y-1 p-2">
                {notifications.map((item) => {
                  const isUnread = !item.read_at;

                  if (item.kind === "download") {
                    const displayTitle = formatNotificationPhotoTitle(item.photo_title);
                    const fileName = formatNotificationFileName(item.photo_title);

                    return (
                      <li key={item.id}>
                        <Link
                          href={`/photo/${item.photo_id}`}
                          onClick={() => setOpen(false)}
                          className={`group flex items-start gap-3 rounded-xl border px-3 py-3 transition ${
                            isUnread
                              ? "border-accent/25 bg-accent/[0.06] hover:border-accent/40 hover:bg-accent/10"
                              : "border-foreground/8 bg-foreground/[0.02] hover:border-foreground/14 hover:bg-foreground/[0.04]"
                          }`}
                        >
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-foreground/10 bg-surface shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_3%,transparent)]">
                            {item.preview_url ? (
                              <Image
                                src={item.preview_url}
                                alt={displayTitle}
                                fill
                                sizes="56px"
                                className="object-cover transition duration-300 group-hover:scale-[1.03]"
                                unoptimized
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-[0.12em] text-foreground/25">
                                NIKARI
                              </div>
                            )}
                            <span className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-full border border-accent/35 bg-[color-mix(in_srgb,var(--accent)_12%,var(--background))]/92 text-[var(--accent-bright)] shadow-[0_4px_12px_rgba(0,0,0,0.35)]">
                              <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" aria-hidden="true">
                                <path
                                  d="M12 3v12m0 0 4-4m-4 4-4"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                                <path d="M5 21h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                              </svg>
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate text-sm font-semibold text-foreground">{displayTitle}</p>
                              {isUnread ? (
                                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent shadow-[0_0_10px_color-mix(in_srgb,var(--accent)_55%,transparent)]" />
                              ) : null}
                            </div>

                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 rounded-full border border-accent/25 bg-accent/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent-bright)]">
                                Download
                              </span>
                              <span className="text-[11px] text-foreground/45">Foto baixada do acervo</span>
                            </div>

                            {fileName && fileName !== displayTitle ? (
                              <p className="mt-1 truncate font-mono text-[10px] text-foreground/28">{fileName}</p>
                            ) : null}

                            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground/32">
                              {formatRelativeTime(item.created_at)}
                            </p>
                          </div>
                        </Link>
                      </li>
                    );
                  }

                  return (
                    <li key={item.id}>
                      <Link
                        href={item.page_path}
                        onClick={() => setOpen(false)}
                        className={`group flex items-start gap-3 rounded-xl border px-3 py-3 transition ${
                          isUnread
                            ? "border-info/20 bg-info/[0.05] hover:border-info/35 hover:bg-info/10"
                            : "border-foreground/8 bg-foreground/[0.02] hover:border-foreground/14 hover:bg-foreground/[0.04]"
                        }`}
                      >
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-foreground/10 bg-[linear-gradient(145deg,color-mix(in_srgb,var(--info)_12%,transparent),color-mix(in_srgb,var(--foreground)_2%,transparent))] text-info">
                          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                            <path
                              d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"
                              stroke="currentColor"
                              strokeWidth="1.6"
                            />
                            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6" />
                          </svg>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-foreground">Visita ao site</p>
                            {isUnread ? (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-info shadow-[0_0_10px_color-mix(in_srgb,var(--info)_45%,transparent)]" />
                            ) : null}
                          </div>
                          <p className="mt-1.5 truncate text-[11px] text-foreground/55">{formatPagePathLabel(item.page_path)}</p>
                          <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-foreground/32">
                            {formatRelativeTime(item.created_at)}
                          </p>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-4 py-6 text-sm text-foreground/35">Nenhuma notificação ainda.</p>
            )}
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={clearConfirmOpen}
        title="Limpar notificações?"
        description="Todas as notificações serão removidas do painel."
        confirmLabel="Sim, limpar"
        tone="warning"
        isPending={isClearing}
        onClose={() => setClearConfirmOpen(false)}
        onConfirm={() => void confirmClearNotifications()}
      />
    </div>
  );
}
