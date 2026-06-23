"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { formatSiteAnalyticsDayLabel } from "@/lib/analytics/siteDay";
import { AdminPanel, AdminSectionHeader } from "@/components/admin/AdminPanel";
import { VitrinePhotoPreviewModal } from "@/components/admin/VitrinePhotoPreviewModal";
import { normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import { resetAnalyticsAction } from "@/services/adminActions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import type { Photo, PhotoAnalyticsSummary, SiteDailyView } from "@/lib/types";

const BTN =
  "rounded-xl border border-foreground/10 bg-surface px-4 py-2.5 text-sm text-foreground/70 transition duration-200 hover:border-accent hover:text-foreground hover:shadow-[0_0_28px_color-mix(in_srgb,var(--accent)_55%,transparent),0_0_12px_color-mix(in_srgb,var(--accent)_35%,transparent)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-foreground/10 disabled:hover:text-foreground/70 disabled:hover:shadow-none";

type AdminAnalyticsPanelProps = {
  analytics: PhotoAnalyticsSummary | null;
  siteDailyViews?: SiteDailyView[];
  todaySiteViews?: number;
};

export function AdminAnalyticsPanel({
  analytics,
  siteDailyViews = [],
  todaySiteViews = 0
}: AdminAnalyticsPanelProps) {
  const router = useRouter();
  const [previewPhoto, setPreviewPhoto] = useState<Photo | null>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const maxDailySiteViews = useMemo(
    () => Math.max(...siteDailyViews.map((row) => row.views), 1),
    [siteDailyViews]
  );

  function confirmResetAnalytics() {
    setFeedback("");
    setError("");

    startTransition(async () => {
      try {
        await resetAnalyticsAction();
        setResetConfirmOpen(false);
        router.refresh();
        setFeedback("Analytics zerados.");
      } catch (caughtError) {
        setError(caughtError instanceof Error ? caughtError.message : "Falha ao zerar analytics.");
      }
    });
  }

  if (!analytics) {
    return (
      <AdminPanel glow="violet" className="h-full">
        <AdminSectionHeader title="Analytics" description="Engajamento do site e do acervo." />
        <p className="text-sm text-foreground/40">Não foi possível carregar os analytics agora.</p>
      </AdminPanel>
    );
  }

  return (
    <AdminPanel glow="violet" className="h-full">
      <AdminSectionHeader
        title="Analytics"
        description="Views de fotos, downloads e tráfego diário do site."
        action={
          <button
            type="button"
            disabled={isPending}
            onClick={() => setResetConfirmOpen(true)}
            className={`${BTN} text-[11px] uppercase tracking-[0.12em]`}
          >
            Zerar analytics
          </button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="admin-analytics-stat admin-analytics-stat--sky">
          <p className="admin-analytics-stat__label">Views de fotos</p>
          <p className="admin-analytics-stat__value">{analytics.totalViews.toLocaleString("pt-BR")}</p>
        </div>
        <div className="admin-analytics-stat admin-analytics-stat--orange">
          <p className="admin-analytics-stat__label">Downloads</p>
          <p className="admin-analytics-stat__value">{analytics.totalDownloads.toLocaleString("pt-BR")}</p>
        </div>
        <div className="admin-analytics-stat admin-analytics-stat--violet">
          <p className="admin-analytics-stat__label">Visitas hoje</p>
          <p className="admin-analytics-stat__value">{todaySiteViews.toLocaleString("pt-BR")}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/40">
            Visitas ao site · {siteDailyViews.length ? `últimos ${siteDailyViews.length} dias` : "sem dados ainda"}
          </p>
          {siteDailyViews.length ? (
            <ul className="mt-3 space-y-2.5">
              {siteDailyViews.map((row) => (
                <li key={row.day} className="flex items-center gap-3 text-xs">
                  <span className="w-14 shrink-0 text-foreground/45">{formatSiteAnalyticsDayLabel(row.day)}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-foreground/5">
                    <div
                      className="admin-analytics-bar h-full rounded-full"
                      style={{ width: `${Math.max(6, (row.views / maxDailySiteViews) * 100)}%` }}
                    />
                  </div>
                  <span className="w-10 shrink-0 text-right font-semibold tabular-nums text-foreground/70">
                    {row.views.toLocaleString("pt-BR")}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-foreground/35">
              As visitas diárias aparecem aqui conforme o tráfego público no site.
            </p>
          )}
        </div>

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/40">Top fotos</p>
          {analytics.topPhotos.length ? (
            <ul className="mt-3 space-y-2">
              {analytics.topPhotos.slice(0, 5).map((photo, index) => {
                const cosplayer = normalizeCosplayerInput(photo.cosplayer) || "Sem cosplayer";

                return (
                  <li key={photo.id} className="admin-analytics-top-photo">
                    <span className="admin-analytics-top-photo__rank">{index + 1}</span>
                    <button
                      type="button"
                      onClick={() => setPreviewPhoto(photo as Photo)}
                      className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-foreground/5"
                      aria-label={`Ver foto de ${cosplayer}`}
                    >
                      <Image
                        src={photo.preview_url ?? photo.url}
                        alt={cosplayer}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </button>
                    <span className="min-w-0 flex-1 truncate font-medium text-foreground/75">{cosplayer}</span>
                    <div className="flex shrink-0 flex-col items-end gap-0.5 text-[11px]">
                      <p className="font-semibold text-info">{photo.views} views</p>
                      <p className="font-semibold text-[var(--accent-bright)]">{photo.downloads} dl</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-foreground/35">Sem fotos ranqueadas ainda.</p>
          )}
        </div>
      </div>

      {feedback ? <p className="mt-4 text-xs text-success">{feedback}</p> : null}
      {error ? <p className="mt-4 text-xs text-error">{error}</p> : null}
      {previewPhoto ? <VitrinePhotoPreviewModal photo={previewPhoto} onClose={() => setPreviewPhoto(null)} /> : null}

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Zerar analytics?"
        description="Views de fotos, downloads e visitas diárias ao site serão resetados. Use só para testes."
        confirmLabel="Sim, zerar"
        tone="warning"
        isPending={isPending}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={confirmResetAnalytics}
      />
    </AdminPanel>
  );
}
