import { HomeHero } from "@/components/home/HomeHero";
import { HomeRecentGallery } from "@/components/home/HomeRecentGallery";
import { HomeStats } from "@/components/home/HomeStats";
import {
  getCachedEvents,
  getCachedPhotoCount,
  getCachedTagStats,
  getCachedVitrinePhotos
} from "@/lib/cache/publicData";
import { isPublicPhotoUrl } from "@/lib/photos/constants";
import { generateFloatingCardLayouts } from "@/lib/home/floatingCards";
import { pickRandomPhotos } from "@/lib/photos/recent";
import { listCollaboratorCosplayers } from "@/services/collaboratorCosplayerService";

export const revalidate = 60;

export default async function HomePage() {
  const [allPhotos, events, photoCount, tagStats, collaborators] = await Promise.all([
    getCachedVitrinePhotos(),
    getCachedEvents(),
    getCachedPhotoCount(),
    getCachedTagStats(),
    listCollaboratorCosplayers()
  ]);
  const photos = allPhotos.filter((photo) => isPublicPhotoUrl(photo.url));
  const floatingPhotos = pickRandomPhotos(photos, 5);
  const floatingCardLayouts = generateFloatingCardLayouts(5);
  const themeBySlug = Object.fromEntries(
    collaborators.map((collaborator) => [collaborator.slug, collaborator.theme_id])
  );

  return (
    <>
      <HomeHero floatingPhotos={floatingPhotos} floatingCardLayouts={floatingCardLayouts} />
      <HomeStats events={events} photoCount={photoCount} searchableTagCount={tagStats.length} />
      <HomeRecentGallery photos={photos} themeBySlug={themeBySlug} />
    </>
  );
}
