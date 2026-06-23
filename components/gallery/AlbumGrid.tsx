import type { Event } from "@/lib/types";
import { AlbumCard } from "@/components/gallery/AlbumCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { galleryGridClass, galleryShellClass } from "@/lib/theme/layoutClasses";

export function AlbumGrid({ events, hideEmptyState = false }: { events: Event[]; hideEmptyState?: boolean }) {
  if (!events.length) {
    if (hideEmptyState) {
      return null;
    }

    return (
      <EmptyState
        title="Nenhum álbum publicado"
        description="Crie eventos e ensaios no painel administrativo para organizar as fotos por coleção."
      />
    );
  }

  return (
    <div className={hideEmptyState ? undefined : galleryShellClass}>
      <div className={galleryGridClass}>
        {events.map((event) => (
          <AlbumCard key={event.id} event={event} />
        ))}
      </div>
    </div>
  );
}
