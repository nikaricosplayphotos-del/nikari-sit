"use client";

import { useEffect, useMemo, useState } from "react";
import type { Event } from "@/lib/types";
import {
  ALBUM_VIEW_MODE_STORAGE_KEY,
  filterAlbumsByStatus,
  type AlbumStatusFilter,
  type AlbumViewMode
} from "@/lib/gallery/albumCollection";
import { AlbumCollectionToolbar } from "@/components/gallery/AlbumCollectionToolbar";
import { AlbumGrid } from "@/components/gallery/AlbumGrid";
import { AlbumListRow } from "@/components/gallery/AlbumListRow";
import { EmptyState } from "@/components/ui/EmptyState";
import { galleryShellClass } from "@/lib/theme/layoutClasses";

type AlbumCollectionExperienceProps = {
  events: Event[];
};

const EMPTY_COPY: Record<AlbumStatusFilter, { title: string; description: string }> = {
  all: {
    title: "Nenhum álbum publicado",
    description: "Crie eventos e ensaios no painel administrativo para organizar as fotos por coleção."
  },
  published: {
    title: "Nenhum álbum publicado",
    description: "Quando um álbum for publicado, ele aparecerá aqui."
  },
  coming_soon: {
    title: "Nenhum evento em breve",
    description: "Álbuns marcados como em breve aparecerão neste filtro."
  }
};

function readStoredViewMode(): AlbumViewMode {
  if (typeof window === "undefined") {
    return "grid";
  }

  const stored = window.localStorage.getItem(ALBUM_VIEW_MODE_STORAGE_KEY);
  return stored === "list" ? "list" : "grid";
}

export function AlbumCollectionExperience({ events }: AlbumCollectionExperienceProps) {
  const [statusFilter, setStatusFilter] = useState<AlbumStatusFilter>("all");
  const [viewMode, setViewMode] = useState<AlbumViewMode>("grid");

  useEffect(() => {
    setViewMode(readStoredViewMode());
  }, []);

  useEffect(() => {
    window.localStorage.setItem(ALBUM_VIEW_MODE_STORAGE_KEY, viewMode);
  }, [viewMode]);

  const filteredEvents = useMemo(() => filterAlbumsByStatus(events, statusFilter), [events, statusFilter]);

  return (
    <div className={galleryShellClass}>
      <AlbumCollectionToolbar
        statusFilter={statusFilter}
        viewMode={viewMode}
        onStatusFilterChange={setStatusFilter}
        onViewModeChange={setViewMode}
        className="mb-4 sm:mb-5"
      />

      {!filteredEvents.length ? (
        <EmptyState title={EMPTY_COPY[statusFilter].title} description={EMPTY_COPY[statusFilter].description} />
      ) : viewMode === "list" ? (
        <div className="flex flex-col gap-2 sm:gap-2.5">
          {filteredEvents.map((event) => (
            <AlbumListRow key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <AlbumGrid events={filteredEvents} hideEmptyState />
      )}
    </div>
  );
}
