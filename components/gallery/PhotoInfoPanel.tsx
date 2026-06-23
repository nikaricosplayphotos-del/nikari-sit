"use client";

import { memo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { TagLink } from "@/components/gallery/TagLink";
import {
  cosplayerDisplayLabel,
  cosplayerInstagramUrl,
  cosplayerToSlug,
  isAdminOnlyCosplayerSlug,
  normalizeCosplayerInput
} from "@/lib/photos/cosplayer";
import { PhotoDownloadButton } from "@/components/gallery/PhotoDownloadButton";
import { FavoriteButton } from "@/components/users/FavoriteButton";
import { LightboxCommunityAccess } from "@/components/users/LightboxCommunityAccess";
import { visiblePhotoTags } from "@/lib/photos/fileNameTag";
import { formatFileSize, formatResolution } from "@/lib/photos/formatImageInfo";
import {
  cosplayerExternalLinkActionLabel,
  cosplayerExternalLinkHost
} from "@/lib/photos/cosplayerProfile";
import { useCosplayerPanelData } from "@/hooks/useCosplayerPanelData";
import type { Photo } from "@/lib/types";

type LightboxCloseOptions = {
  skipHistoryBack?: boolean;
};

type PhotoInfoPanelProps = {
  photo: Photo;
  onClose?: (options?: LightboxCloseOptions) => void;
  layout?: "side" | "sheet" | "page";
};

const sectionMotion = {
  hidden: { opacity: 0, y: 14 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: index * 0.07, duration: 0.42, ease: "easeOut" as const }
  })
};

const cosplayerActionClass =
  "group flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-foreground/12 bg-foreground/[0.03] px-4 py-3 text-left transition duration-200 hover:-translate-y-px hover:border-accent/40 hover:bg-accent/8 hover:shadow-accent-sm";

function PhotoInfoPanel({ photo, onClose, layout = "side" }: PhotoInfoPanelProps) {
  const dismissForNavigation = () => onClose?.({ skipHistoryBack: true });
  const cosplayer = normalizeCosplayerInput(photo.cosplayer);
  const instagramUrl = cosplayerInstagramUrl(cosplayer);
  const visibleTags = visiblePhotoTags(photo.tags);
  const cosplayerSlug = cosplayer ? cosplayerToSlug(cosplayer) : null;
  const publicCosplayerSlug = cosplayerSlug && !isAdminOnlyCosplayerSlug(cosplayerSlug) ? cosplayerSlug : null;

  const {
    photoCount: cosplayerPhotoCount,
    profileExternalUrl,
    profileDisplayName,
    communityUser,
    loading: loadingCosplayerCount
  } = useCosplayerPanelData(publicCosplayerSlug);

  const fallbackCosplayerLabel = cosplayerDisplayLabel(cosplayer);
  const cosplayerLabel = profileDisplayName?.trim() || fallbackCosplayerLabel;
  const fromAdminProfile = Boolean(profileExternalUrl);
  const externalProfileUrl = profileExternalUrl ?? instagramUrl;
  const externalLinkActionLabel = externalProfileUrl
    ? cosplayerExternalLinkActionLabel(externalProfileUrl, fromAdminProfile)
    : null;
  const externalLinkSubtitle = externalProfileUrl ? cosplayerExternalLinkHost(externalProfileUrl) : null;

  const isSheet = layout === "sheet";

  const shellClass =
    isSheet
      ? "space-y-3 pb-1"
      : layout === "page"
        ? "space-y-4"
        : "h-full space-y-4 overflow-y-auto border-l border-foreground/10 bg-surface-panel/88 p-5 backdrop-blur-xl lg:p-6";

  const cardClass =
    layout === "page"
      ? "rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4 shadow-[0_0_28px_var(--card-glow)] backdrop-blur-sm"
      : isSheet
        ? "rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4 shadow-[0_0_24px_var(--card-glow)] backdrop-blur-sm"
        : "rounded-2xl border border-foreground/10 bg-foreground/[0.025] p-4 shadow-[0_0_32px_var(--card-glow)] backdrop-blur-sm";

  let sectionIndex = 0;

  if (isSheet) {
    return (
      <aside className={shellClass}>
        <div className={cardClass}>
          <h2 className="font-display text-lg font-black uppercase tracking-[0.12em] text-accent">
            {photo.events?.name ?? "Vitrine"}
          </h2>

          {cosplayer ? (
            <div className="mt-3">
              <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-accent-soft/60">
                <span aria-hidden>🎭</span>
                Cosplayer
              </p>
              <p className="mt-2 rounded-xl border border-foreground/8 bg-foreground/[0.02] px-4 py-3 font-display text-lg font-black uppercase tracking-[0.06em] text-foreground">
                {cosplayerLabel}
              </p>

              {profileDisplayName?.trim() && cosplayerLabel !== fallbackCosplayerLabel ? (
                <p className="mt-2 text-xs text-foreground/40">Registrado nas fotos como {fallbackCosplayerLabel}</p>
              ) : null}

              {externalProfileUrl || publicCosplayerSlug ? (
                <div className="mt-2.5 space-y-2">
                  {externalProfileUrl ? (
                    <a
                      href={externalProfileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cosplayerActionClass}
                    >
                      <span>
                        <span className="flex items-center gap-2 text-sm font-semibold text-foreground/82 group-hover:text-foreground">
                          <span aria-hidden>📷</span>
                          {externalLinkActionLabel}
                        </span>
                        <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/40 group-hover:text-accent-soft">
                          {externalLinkSubtitle}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm text-accent" aria-hidden>
                        ↗
                      </span>
                    </a>
                  ) : null}

                  {publicCosplayerSlug ? (
                    <Link
                      href={`/cosplayer/${publicCosplayerSlug}`}
                      prefetch
                      onClick={dismissForNavigation}
                      className={cosplayerActionClass}
                    >
                      <span>
                        <span className="flex items-center gap-2 text-sm font-semibold text-foreground/82 group-hover:text-foreground">
                          <span aria-hidden>📸</span>
                          {loadingCosplayerCount ? (
                            <span className="animate-pulse text-foreground/45">Carregando fotos...</span>
                          ) : cosplayerPhotoCount !== null ? (
                            <span>
                              {cosplayerPhotoCount} foto{cosplayerPhotoCount === 1 ? "" : "s"} no site
                            </span>
                          ) : (
                            <span className="text-foreground/45">Ver fotos deste cosplayer</span>
                          )}
                        </span>
                        <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/40 group-hover:text-accent-soft">
                          Ver todas na galeria
                        </span>
                      </span>
                      <span className="shrink-0 text-sm text-accent" aria-hidden>
                        →
                      </span>
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        {visibleTags.length ? (
          <div className={cardClass}>
            <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-accent-soft/60">
              <span aria-hidden>#</span>
              Tags
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {visibleTags.map((tag) => (
                <TagLink key={tag} tag={tag} onNavigate={dismissForNavigation} />
              ))}
            </div>
          </div>
        ) : null}

        <div className={cardClass}>
          <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-accent-soft/60">
            <span aria-hidden>◈</span>
            Informações da imagem
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-foreground/8 bg-foreground/8 px-3 py-2.5">
              <dt className="text-[10px] text-foreground/50">Resolução</dt>
              <dd className="mt-1 font-display text-sm font-bold text-foreground/88">
                {formatResolution(photo.width, photo.height)}
              </dd>
            </div>
            <div className="rounded-xl border border-foreground/8 bg-foreground/8 px-3 py-2.5">
              <dt className="text-[10px] text-foreground/50">Tamanho</dt>
              <dd className="mt-1 font-display text-sm font-bold text-foreground/88">
                {formatFileSize(photo.file_size_bytes)}
              </dd>
            </div>
          </dl>
        </div>

        <PhotoDownloadButton
          photoId={photo.id}
          className="neon-button flex w-full items-center justify-center gap-2 rounded-full px-4 py-3.5 text-xs font-black uppercase tracking-[0.14em] shadow-accent-md"
        />

        <FavoriteButton photoId={photo.id} className="w-full" />
        <LightboxCommunityAccess
          onClose={onClose}
          cosplayerSlug={publicCosplayerSlug}
          cosplayerLabel={cosplayerLabel}
          communityUser={communityUser}
          loadingCosplayer={loadingCosplayerCount}
        />
      </aside>
    );
  }

  return (
    <aside className={shellClass}>
      <motion.div
        custom={sectionIndex++}
        variants={sectionMotion}
        initial="hidden"
        animate="visible"
        className={cardClass}
      >
        <h2 className="font-display text-lg font-black uppercase tracking-[0.14em] text-accent drop-shadow-[0_0_18px_var(--accent-glow)] sm:text-xl">
          {photo.events?.name ?? "Vitrine"}
        </h2>
      </motion.div>

      {cosplayer ? (
        <motion.div
          custom={sectionIndex++}
          variants={sectionMotion}
          initial="hidden"
          animate="visible"
          className={cardClass}
        >
          <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-accent-soft/60">
            <span aria-hidden>🎭</span>
            Cosplayer
          </p>

          <div className="mt-3 space-y-2.5">
            <p className="rounded-xl border border-foreground/8 bg-foreground/[0.02] px-4 py-3 font-display text-lg font-black uppercase tracking-[0.08em] text-foreground sm:text-xl">
              {cosplayerLabel}
            </p>

            {profileDisplayName?.trim() && cosplayerLabel !== fallbackCosplayerLabel ? (
              <p className="text-xs text-foreground/40">Registrado nas fotos como {fallbackCosplayerLabel}</p>
            ) : null}

            {externalProfileUrl || publicCosplayerSlug ? (
              <div className="space-y-2.5">
                {externalProfileUrl ? (
                  <a
                    href={externalProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cosplayerActionClass}
                  >
                    <span>
                      <span className="flex items-center gap-2 text-sm font-semibold text-foreground/82 group-hover:text-foreground">
                        <span aria-hidden>📷</span>
                        {externalLinkActionLabel}
                      </span>
                      <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/40 group-hover:text-accent-soft">
                        {externalLinkSubtitle}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm text-accent transition group-hover:translate-x-0.5" aria-hidden>
                      ↗
                    </span>
                  </a>
                ) : null}

                {publicCosplayerSlug ? (
                  <Link
                    href={`/cosplayer/${publicCosplayerSlug}`}
                    prefetch
                    onClick={dismissForNavigation}
                    className={cosplayerActionClass}
                  >
                    <span>
                      <span className="flex items-center gap-2 text-sm font-semibold text-foreground/82 group-hover:text-foreground">
                        <span aria-hidden>📸</span>
                        {loadingCosplayerCount ? (
                          <span className="animate-pulse text-foreground/45">Carregando fotos...</span>
                        ) : cosplayerPhotoCount !== null ? (
                          <span>
                            {cosplayerPhotoCount} foto{cosplayerPhotoCount === 1 ? "" : "s"} no site
                          </span>
                        ) : (
                          <span className="text-foreground/45">Ver fotos deste cosplayer</span>
                        )}
                      </span>
                      <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.14em] text-foreground/40 group-hover:text-accent-soft">
                        Ver todas na galeria
                      </span>
                    </span>
                    <span className="shrink-0 text-sm text-accent transition group-hover:translate-x-0.5" aria-hidden>
                      →
                    </span>
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>
        </motion.div>
      ) : null}

      {visibleTags.length ? (
        <motion.div
          custom={sectionIndex++}
          variants={sectionMotion}
          initial="hidden"
          animate="visible"
          className={cardClass}
        >
          <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-accent-soft/60">
            <span aria-hidden>#</span>
            Tags
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {visibleTags.map((tag, index) => (
              <motion.div
                key={tag}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.12 + index * 0.05, duration: 0.3 }}
              >
                <TagLink tag={tag} onNavigate={dismissForNavigation} />
              </motion.div>
            ))}
          </div>
        </motion.div>
      ) : null}

      <motion.div
        custom={sectionIndex++}
        variants={sectionMotion}
        initial="hidden"
        animate="visible"
        className={cardClass}
      >
        <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-accent-soft/60">
          <span aria-hidden>◈</span>
          Informações da imagem
        </p>
        <dl className="mt-3 grid gap-2.5">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-foreground/8 bg-foreground/8 px-3 py-2.5">
            <dt className="flex items-center gap-2 text-sm text-foreground/55">
              <span aria-hidden>◈</span>
              Resolução
            </dt>
            <dd className="font-display text-sm font-bold text-foreground/88">{formatResolution(photo.width, photo.height)}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-xl border border-foreground/8 bg-foreground/8 px-3 py-2.5">
            <dt className="flex items-center gap-2 text-sm text-foreground/55">
              <span aria-hidden>⬡</span>
              Tamanho
            </dt>
            <dd className="font-display text-sm font-bold text-foreground/88">{formatFileSize(photo.file_size_bytes)}</dd>
          </div>
        </dl>
      </motion.div>

      <motion.div custom={sectionIndex++} variants={sectionMotion} initial="hidden" animate="visible">
        <PhotoDownloadButton
          photoId={photo.id}
          className="neon-button flex w-full items-center justify-center gap-2 rounded-full px-4 py-3.5 text-xs font-black uppercase tracking-[0.14em] shadow-accent-md transition hover:shadow-accent-lg"
        />
      </motion.div>

      <motion.div custom={sectionIndex++} variants={sectionMotion} initial="hidden" animate="visible" className="space-y-3">
        <FavoriteButton photoId={photo.id} className="w-full" />
        <LightboxCommunityAccess
          onClose={onClose}
          cosplayerSlug={publicCosplayerSlug}
          cosplayerLabel={cosplayerLabel}
          communityUser={communityUser}
          loadingCosplayer={loadingCosplayerCount}
        />
      </motion.div>
    </aside>
  );
}

const MemoizedPhotoInfoPanel = memo(PhotoInfoPanel);
MemoizedPhotoInfoPanel.displayName = "PhotoInfoPanel";

export { MemoizedPhotoInfoPanel as PhotoInfoPanel };
