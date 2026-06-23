"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactElement } from "react";
import {
  readCosplayerCardOrder,
  sortCosplayerCardEntries,
  writeCosplayerCardOrder,
  type CosplayerCardEntry
} from "@/lib/admin/cosplayerCardOrder";
import { UNASSIGNED_COSPLAYER_NAME, UNASSIGNED_COSPLAYER_SLUG, isGroupCosplayer, isPlaceholderCosplayer } from "@/lib/photos/groupPhoto";
import { isSayuriLlyCosplayerSlug } from "@/collaborator/cosplayers/sayuri_lly/isSayuriLlyCosplayerSlug";
import { AdminCollaboratorCosplayersPanel } from "@/components/admin/AdminCollaboratorCosplayersPanel";
import { CosplayerAlbumModal } from "@/components/admin/CosplayerAlbumModal";
import { AdminDragReorderToggle } from "@/components/admin/AdminDragReorderToggle";
import { CosplayerCard } from "@/components/admin/CosplayerCard";
import { SortablePhotoGrid } from "@/components/admin/SortablePhotoGrid";
import { TagsOverview } from "@/components/admin/TagsOverview";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAdminDragReorder } from "@/hooks/AdminDragReorderContext";
import type { CosplayerGroup, TagStat } from "@/lib/types";
import "./admin-cosplayers.css";

type AdminCosplayersExperienceProps = {
  cosplayers: CosplayerGroup[];
  withoutCosplayerCount: number;
  tags: TagStat[];
  collaboratorSlugs: string[];
  collaboratorThemeBySlug: Record<string, string | null>;
  customFolderIds: string[];
};

type TabId = "cosplayers" | "collaborator" | "tags";

function getCosplayerHighlight(cosplayer: string): CosplayerCardEntry["highlight"] {
  if (isGroupCosplayer(cosplayer)) {
    return "group";
  }

  if (isPlaceholderCosplayer(cosplayer)) {
    return "placeholder";
  }

  return "default";
}

function buildEntries(cosplayers: CosplayerGroup[], withoutCosplayerCount: number) {
  const entries: CosplayerCardEntry[] = [];

  if (withoutCosplayerCount > 0) {
    entries.push({
      id: UNASSIGNED_COSPLAYER_SLUG,
      slug: UNASSIGNED_COSPLAYER_SLUG,
      cosplayer: UNASSIGNED_COSPLAYER_NAME,
      photo_count: withoutCosplayerCount,
      cover_url: null,
      highlight: "unassigned"
    });
  }

  for (const cosplayer of cosplayers) {
    entries.push({
      id: cosplayer.slug,
      slug: cosplayer.slug,
      cosplayer: cosplayer.cosplayer,
      photo_count: cosplayer.photo_count,
      cover_url: cosplayer.cover_url,
      highlight: getCosplayerHighlight(cosplayer.cosplayer)
    });
  }

  return entries;
}

export function AdminCosplayersExperience({
  cosplayers,
  withoutCosplayerCount,
  tags,
  collaboratorSlugs,
  collaboratorThemeBySlug,
  customFolderIds
}: AdminCosplayersExperienceProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("cosplayers");
  const [selectedCosplayer, setSelectedCosplayer] = useState<CosplayerGroup | null>(null);
  const [cardOrder, setCardOrder] = useState<string[] | null>(null);
  const { effectiveDragEnabled } = useAdminDragReorder();

  const baseEntries = useMemo(
    () => buildEntries(cosplayers, withoutCosplayerCount),
    [cosplayers, withoutCosplayerCount]
  );

  useEffect(() => {
    setCardOrder(readCosplayerCardOrder());
  }, []);

  const orderedEntries = useMemo(
    () => sortCosplayerCardEntries(baseEntries, cardOrder),
    [baseEntries, cardOrder]
  );

  const stats = useMemo(() => {
    const albums = baseEntries.length;
    const photos = baseEntries.reduce((sum, entry) => sum + entry.photo_count, 0);
    return { albums, photos, collaborators: collaboratorSlugs.length };
  }, [baseEntries, collaboratorSlugs.length]);

  function handleCatalogChanged() {
    router.refresh();
  }

  function handleReorder(nextOrder: string[]) {
    setCardOrder(nextOrder);
    writeCosplayerCardOrder(nextOrder);
  }

  function openEntry(entry: CosplayerCardEntry) {
    setSelectedCosplayer({
      cosplayer: entry.cosplayer,
      slug: entry.slug,
      photo_count: entry.photo_count,
      cover_url: entry.cover_url
    });
  }

  const tabs: { id: TabId; label: string; count: number; icon: ReactElement }[] = [
    { id: "cosplayers", label: "Cosplayers", count: orderedEntries.length, icon: <MaskIcon /> },
    { id: "collaborator", label: "Colaboradores", count: collaboratorSlugs.length, icon: <StarIcon /> },
    { id: "tags", label: "Tags", count: tags.length, icon: <TagIcon /> }
  ];

  return (
    <div>
      {/* stats strip */}
      <div className="mb-5 grid grid-cols-3 gap-2.5 sm:gap-3">
        <StatCard label="Álbuns" value={stats.albums} icon={<AlbumIcon />} tone="accent" />
        <StatCard label="Colaboradores" value={stats.collaborators} icon={<StarIcon />} tone="amber" />
        <StatCard label="Fotos" value={stats.photos} icon={<CameraIcon />} tone="sky" />
      </div>

      {/* segmented tabs */}
      <div className="mb-5 inline-flex w-full gap-1 rounded-2xl border border-white/10 bg-white/[0.02] p-1 sm:w-auto">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`group relative flex flex-1 min-h-10 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold uppercase tracking-[0.1em] transition sm:flex-none sm:px-5 ${
                active
                  ? "bg-gradient-to-br from-[#ff6600]/25 to-[#ff6600]/10 text-[#ff8a3d] shadow-[inset_0_0_0_1px_rgba(255,102,0,0.35)]"
                  : "text-white/45 hover:text-white/80"
              }`}
            >
              <span className={`h-4 w-4 ${active ? "text-[#ff8a3d]" : "text-white/40 group-hover:text-white/70"}`}>
                {tab.icon}
              </span>
              <span className="hidden sm:inline">{tab.label}</span>
              <span
                className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-extrabold ${
                  active ? "bg-[#ff6600]/30 text-[#ffb27a]" : "bg-white/10 text-white/50"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {activeTab === "cosplayers" ? (
        orderedEntries.length ? (
          <div>
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/35">
                <GripHintIcon className="h-3.5 w-3.5 text-white/30" />
                <span className="hidden sm:inline">Arraste pelo ícone para reorganizar os álbuns</span>
                <span className="sm:hidden">Ative Reordenar e arraste</span>
              </p>
              <AdminDragReorderToggle className="self-end sm:self-auto" />
            </div>
            <SortablePhotoGrid
              items={orderedEntries}
              dragEnabled={effectiveDragEnabled}
              gridClassName="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
              onReorder={handleReorder}
              renderItem={(entry, { dragHandleProps }) => (
                <CosplayerCard
                  nome={entry.cosplayer}
                  foto_url={entry.cover_url}
                  contagem_fotos={entry.photo_count}
                  highlight={entry.highlight}
                  isCollaborator={collaboratorSlugs.includes(entry.slug)}
                  isSayuri={isSayuriLlyCosplayerSlug(entry.slug)}
                  dragHandleProps={dragHandleProps}
                  onOpen={() => openEntry(entry)}
                />
              )}
            />
          </div>
        ) : (
          <EmptyState
            title="Nenhum cosplayer encontrado"
            description="Preencha o campo Cosplayer nas fotos para gerar álbuns automaticamente."
          />
        )
      ) : activeTab === "collaborator" ? (
        <AdminCollaboratorCosplayersPanel
          entries={orderedEntries}
          initialCollaboratorSlugs={collaboratorSlugs}
          initialThemeBySlug={collaboratorThemeBySlug}
          initialCustomFolderIds={customFolderIds}
        />
      ) : (
        <TagsOverview tags={tags} />
      )}

      {selectedCosplayer ? (
        <CosplayerAlbumModal
          cosplayer={selectedCosplayer.cosplayer}
          slug={selectedCosplayer.slug}
          open
          onClose={() => setSelectedCosplayer(null)}
          onCatalogChanged={handleCatalogChanged}
        />
      ) : null}
    </div>
  );
}

/* ----------------------------------- pieces ---------------------------------- */

const STAT_TONE: Record<string, string> = {
  accent: "text-[#ff8a3d]",
  amber: "text-amber-300",
  sky: "text-sky-300"
};

function StatCard({
  label,
  value,
  icon,
  tone
}: {
  label: string;
  value: number;
  icon: ReactElement;
  tone: keyof typeof STAT_TONE;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-3 sm:p-3.5">
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/[0.04] ${STAT_TONE[tone]}`}>
        <span className="h-4 w-4">{icon}</span>
      </span>
      <div className="min-w-0">
        <p className="font-display text-lg font-black leading-none text-white sm:text-xl">{value}</p>
        <p className="mt-1 truncate text-[10px] font-bold uppercase tracking-[0.12em] text-white/40">{label}</p>
      </div>
    </div>
  );
}

/* ------------------------------------ icons ---------------------------------- */

function MaskIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 6c3 0 5 1 9 1s6-1 9-1c0 6-2 11-5 11-1.6 0-2.4-1.2-4-1.2S8.6 17 7 17C4 17 3 12 3 6z" />
      <circle cx="8.5" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="currentColor" aria-hidden>
      <path d="M12 2.6l2.7 5.9 6.4.7-4.8 4.3 1.3 6.3L12 17.9 6.4 19.8l1.3-6.3L2.9 9.2l6.4-.7z" />
    </svg>
  );
}

function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 12.5V4.5A1.5 1.5 0 0 1 4.5 3h8L21 11.5a1.6 1.6 0 0 1 0 2.3l-6.2 6.2a1.6 1.6 0 0 1-2.3 0z" />
      <circle cx="7.6" cy="7.6" r="1.4" />
    </svg>
  );
}

function AlbumIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="4" width="18" height="16" rx="2.2" />
      <path d="M3 15l5-4 4 3 3-2 6 4" />
      <circle cx="9" cy="9" r="1.4" />
    </svg>
  );
}

function CameraIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2L8 5h8l1.5 2h2A1.5 1.5 0 0 1 21 8.5V18a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18z" />
      <circle cx="12" cy="13" r="3.4" />
    </svg>
  );
}

function GripHintIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="currentColor" aria-hidden>
      <circle cx="5" cy="4" r="1.2" />
      <circle cx="11" cy="4" r="1.2" />
      <circle cx="5" cy="8" r="1.2" />
      <circle cx="11" cy="8" r="1.2" />
      <circle cx="5" cy="12" r="1.2" />
      <circle cx="11" cy="12" r="1.2" />
    </svg>
  );
}
