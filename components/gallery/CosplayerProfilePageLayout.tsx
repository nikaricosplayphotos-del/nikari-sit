import { memo } from "react";
import { isLilyCyberCosplayerSlug } from "@/collaborator/cosplayers/lily_cyber/isLilyCyberCosplayerSlug";
import type { GalleryPhotoCountTone } from "@/components/gallery/GalleryPhotoCountBadge";
import { CosplayerProfile } from "@/components/gallery/CosplayerProfile";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { AnimatedPublicPageContent } from "@/components/ui/AnimatedPublicPage";
import { FadeInUp } from "@/components/ui/PageMotion";
import { CollaboratorProfileHeader } from "@/collaborator";
import { collaboratorSlugToFolderId } from "@/collaborator/shared/slugToFolderId";
import type { CosplayerProfile as CosplayerProfileRecord, Photo } from "@/lib/types";

type CosplayerProfilePageLayoutProps = {
  cosplayer: string;
  slug: string;
  isCollaborator: boolean;
  themeId?: string | null;
  /** Whether an account is officially linked to this cosplayer profile. */
  linked?: boolean;
  photoCount: number;
  photos: Photo[];
  profile: Pick<CosplayerProfileRecord, "display_name" | "external_url"> | null;
};

function ProfileGallerySection({
  photos,
  photoCount,
  photoCountTone
}: {
  photos: Photo[];
  photoCount: number;
  photoCountTone: GalleryPhotoCountTone;
}) {
  return (
    <GalleryGrid
      photos={photos}
      emptyDescription="Nenhuma foto encontrada para este cosplayer."
      showAlbumType
      photoCount={photoCount}
      photoCountTone={photoCountTone}
    />
  );
}

function galleryPhotoCountTone(slug: string, isCollaborator: boolean): GalleryPhotoCountTone {
  if (isLilyCyberCosplayerSlug(slug)) {
    return "celestial";
  }
  if (isCollaborator && collaboratorSlugToFolderId(slug) === "sayuri_lly") {
    return "spirit";
  }
  return "default";
}

const MemoizedProfileGallerySection = memo(ProfileGallerySection);

export function CosplayerProfilePageLayout({
  cosplayer,
  slug,
  isCollaborator,
  themeId,
  linked,
  photoCount,
  photos,
  profile
}: CosplayerProfilePageLayoutProps) {
  const photoCountTone = galleryPhotoCountTone(slug, isCollaborator);

  return (
    <section className="section-shell min-h-screen pb-14 pt-24 sm:pb-16 sm:pt-28 md:pb-20 md:pt-32">
      <div className="relative isolate mb-3 sm:mb-4">
        <FadeInUp>
          {isCollaborator ? (
            <CollaboratorProfileHeader
              slug={slug}
              themeId={themeId}
              cosplayer={cosplayer}
              profile={profile}
              linked={linked}
            />
          ) : (
            <CosplayerProfile cosplayer={cosplayer} profile={profile} />
          )}
        </FadeInUp>
      </div>

      <div className="relative z-0">
        <AnimatedPublicPageContent className="mt-3 sm:mt-4" delay={0.18}>
          <MemoizedProfileGallerySection
            photos={photos}
            photoCount={photoCount}
            photoCountTone={photoCountTone}
          />
        </AnimatedPublicPageContent>
      </div>
    </section>
  );
}
