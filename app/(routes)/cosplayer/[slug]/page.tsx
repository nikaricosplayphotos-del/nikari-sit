import { notFound } from "next/navigation";
import { CosplayerProfilePageLayout } from "@/components/gallery/CosplayerProfilePageLayout";
import { isAdminOnlyCosplayerSlug, normalizeCosplayerInput } from "@/lib/photos/cosplayer";
import { getCosplayerProfile } from "@/services/cosplayerProfileService";
import { getPhotosByCosplayerSlug } from "@/services/photoService";
import { getCollaboratorThemeId, isCollaboratorCosplayerSlug } from "@/services/collaboratorCosplayerService";
import { isCosplayerProfileLinked } from "@/services/linkedAccountService";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export const revalidate = 60;

export default async function CosplayerPage({ params }: PageProps) {
  const { slug } = await params;

  if (isAdminOnlyCosplayerSlug(slug)) {
    notFound();
  }

  const [photos, profile, isCollaborator, themeId, linked] = await Promise.all([
    getPhotosByCosplayerSlug(slug),
    getCosplayerProfile(slug).catch(() => null),
    isCollaboratorCosplayerSlug(slug).catch(() => false),
    getCollaboratorThemeId(slug).catch(() => null),
    isCosplayerProfileLinked(slug).catch(() => false)
  ]);

  if (!photos.length) {
    notFound();
  }

  const cosplayer = normalizeCosplayerInput(photos[0].cosplayer);

  return (
    <CosplayerProfilePageLayout
      cosplayer={cosplayer}
      slug={slug}
      isCollaborator={isCollaborator}
      themeId={themeId}
      linked={linked}
      photoCount={photos.length}
      photos={photos}
      profile={profile}
    />
  );
}
