"use client";

import { useEffect, useMemo, useState } from "react";
import { AdminAlbumGrid } from "@/components/admin/AdminAlbumGrid";
import { AdminAlbumPhotosPanel } from "@/components/admin/AdminAlbumPhotosPanel";
import { DeleteAlbumDialog } from "@/components/admin/DeleteAlbumDialog";
import { EditAlbumDialog } from "@/components/admin/EditAlbumDialog";
import { EventForm } from "@/components/admin/EventForm";
import { AlbumCollectionToolbar } from "@/components/gallery/AlbumCollectionToolbar";
import { AdminAlbumListRow } from "@/components/admin/AdminAlbumListRow";
import {
  ALBUM_VIEW_MODE_STORAGE_KEY,
  filterAlbumsByStatus,
  sortAlbumsByDateDesc,
  type AlbumStatusFilter,
  type AlbumViewMode
} from "@/lib/gallery/albumCollection";
import type { Event, EventType } from "@/lib/types";

type AdminAlbumManagerProps = {
  events: Event[];
  title?: string;
  description?: string;
  albumType?: EventType;
};

function mergeAlbumState(current: Event | null, updated: Event) {
  return current?.id === updated.id ? { ...current, ...updated } : current;
}

export function AdminAlbumManager({
  events,
  title = "Álbuns",
  description,
  albumType = "eventos"
}: AdminAlbumManagerProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [selectedAlbum, setSelectedAlbum] = useState<Event | null>(null);
  const [albumToDelete, setAlbumToDelete] = useState<Event | null>(null);
  const [albumToEdit, setAlbumToEdit] = useState<Event | null>(null);
  const [statusFilter, setStatusFilter] = useState<AlbumStatusFilter>("all");
  const [viewMode, setViewMode] = useState<AlbumViewMode>("grid");

  useEffect(() => {
    const stored = window.localStorage.getItem(ALBUM_VIEW_MODE_STORAGE_KEY);
    setViewMode(stored === "list" ? "list" : "grid");
  }, []);

  useEffect(() => {
    window.localStorage.setItem(ALBUM_VIEW_MODE_STORAGE_KEY, viewMode);
  }, [viewMode]);

  const filteredEvents = useMemo(
    () => sortAlbumsByDateDesc(filterAlbumsByStatus(events, statusFilter)),
    [events, statusFilter]
  );

  useEffect(() => {
    if (!selectedAlbum) {
      return;
    }

    const freshAlbum = events.find((event) => event.id === selectedAlbum.id);

    if (freshAlbum) {
      setSelectedAlbum((current) => (current ? { ...current, ...freshAlbum } : freshAlbum));
    }
  }, [events, selectedAlbum?.id]);

  function handleAlbumUpdated(updated: Event) {
    setSelectedAlbum((current) => mergeAlbumState(current, updated));
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-black uppercase tracking-[0.12em] text-foreground">{title}</h1>
          <p className="mt-2 text-sm text-foreground/40">{events.length} álbuns no total</p>
          {description ? <p className="mt-1 text-sm text-foreground/32">{description}</p> : null}
        </div>
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className="inline-flex items-center justify-center gap-2 self-start rounded-full border border-accent/35 bg-accent/15 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-accent transition hover:border-accent/55 hover:bg-accent/25"
        >
          <span className="text-base leading-none">+</span>
          Novo álbum
        </button>
      </div>

      <AlbumCollectionToolbar
        statusFilter={statusFilter}
        viewMode={viewMode}
        onStatusFilterChange={setStatusFilter}
        onViewModeChange={setViewMode}
        className="mb-5"
      />

      {viewMode === "list" ? (
        <div className="flex flex-col gap-2.5">
          {filteredEvents.map((event, index) => (
            <AdminAlbumListRow
              key={event.id}
              event={event}
              priority={index < 4}
              onViewAlbum={setSelectedAlbum}
              onDeleteRequest={setAlbumToDelete}
              onEditRequest={setAlbumToEdit}
            />
          ))}
        </div>
      ) : (
        <AdminAlbumGrid
          events={filteredEvents}
          onCreateAlbum={() => setIsCreating(true)}
          onViewAlbum={setSelectedAlbum}
          onEditAlbum={setAlbumToEdit}
        />
      )}

      {isCreating ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4">
          <button
            type="button"
            aria-label="Fechar criação de álbum"
            onClick={() => setIsCreating(false)}
            className="absolute inset-0 bg-black/80"
          />

          <div className="relative max-h-[min(92dvh,640px)] w-full max-w-[400px] overflow-y-auto rounded-t-2xl shadow-[0_32px_90px_rgba(0,0,0,0.55)] sm:max-h-[min(88dvh,680px)] sm:rounded-[1.75rem]">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-foreground/10 bg-black/45 text-sm text-foreground/55 transition hover:border-accent/45 hover:text-accent sm:right-4 sm:top-4 sm:h-9 sm:w-9"
              aria-label="Fechar"
            >
              x
            </button>
            <EventForm defaultType={albumType} lockType onCreated={() => setIsCreating(false)} />
          </div>
        </div>
      ) : null}

      {selectedAlbum ? (
        <AdminAlbumPhotosPanel
          album={selectedAlbum}
          onClose={() => setSelectedAlbum(null)}
          onAlbumUpdated={handleAlbumUpdated}
          onDeleteAlbumRequest={setAlbumToDelete}
          onEditAlbumRequest={setAlbumToEdit}
        />
      ) : null}

      <EditAlbumDialog album={albumToEdit} onClose={() => setAlbumToEdit(null)} onUpdated={handleAlbumUpdated} />

      <DeleteAlbumDialog
        album={albumToDelete}
        onClose={() => setAlbumToDelete(null)}
        onDeleted={() => setSelectedAlbum(null)}
      />
    </div>
  );
}
