import { notFound } from "next/navigation";
import { AlbumPaginatedGallery } from "@/components/gallery/AlbumPaginatedGallery";
import { AlbumCollectionExperience } from "@/components/gallery/AlbumCollectionExperience";
import { AnimatedPublicPageContent, AnimatedPublicPageHeader } from "@/components/ui/AnimatedPublicPage";
import { getEvents } from "@/services/eventService";
import { getPhotos } from "@/services/photoService";

type PageProps = {
  searchParams: Promise<{ eventId?: string }>;
};

export const revalidate = 60;

export default async function EventosPage({ searchParams }: PageProps) {
  const { eventId } = await searchParams;
  const [events, photos] = await Promise.all([getEvents("eventos"), eventId ? getPhotos({ eventId }) : Promise.resolve([])]);
  const selectedEvent = events.find((event) => event.id === eventId);

  if (eventId && (!selectedEvent || selectedEvent.status !== "published")) {
    notFound();
  }

  return (
    <section className="section-shell min-h-screen pb-16 pt-28 sm:pt-32 md:pb-20">
      <AnimatedPublicPageHeader
        backHref={eventId ? "/eventos" : undefined}
        backLabel={eventId ? "Voltar aos eventos" : undefined}
        eyebrow="Eventos"
        title={selectedEvent?.name ?? "Álbum de eventos"}
        description={
          selectedEvent
            ? `${selectedEvent.photo_count ?? photos.length} fotos publicadas`
            : "Fotos organizadas por cobertura, evento e encontro."
        }
      />

      <AnimatedPublicPageContent>
        {eventId ? (
          <AlbumPaginatedGallery photos={photos} emptyDescription="Este evento ainda não possui fotos publicadas." />
        ) : (
          <AlbumCollectionExperience events={events} />
        )}
      </AnimatedPublicPageContent>
    </section>
  );
}
