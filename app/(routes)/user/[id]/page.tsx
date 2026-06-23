import { notFound, redirect } from "next/navigation";
import { UserProfileView } from "@/components/users/UserProfileView";
import { canAccessCosplayManager } from "@/lib/cosplay/access";
import { COSPLAY_OWNER_SLUG } from "@/lib/cosplay/constants";
import { resolveUserProfileCardData } from "@/lib/users/profileCard";
import { listCosplayerPhotosForAvatarEditor, resolveUserAvatar } from "@/lib/users/avatarPhoto";
import { getCurrentProfile, requireActiveUser } from "@/services/authService";
import { getUserFavorites } from "@/services/favoriteService";
import { getSiteOwnerPublicProfile } from "@/services/siteOwnerService";
import { getUserProfileById, profileToPublicUserProfile } from "@/services/userService";
import { isSayuriLlyCosplayerSlug } from "@/collaborator/cosplayers/sayuri_lly/isSayuriLlyCosplayerSlug";
import type { Photo } from "@/lib/types";

type UserProfilePageProps = {
  params: Promise<{ id: string }>;
};

function mapFavoritePhotoToGalleryPhoto(
  photo: NonNullable<Awaited<ReturnType<typeof getUserFavorites>>[number]["photos"]>
): Photo {
  return {
    id: photo.id,
    url: photo.url,
    preview_url: photo.preview_url,
    title: photo.title ?? "",
    event_id: null,
    tags: [],
    cosplayer: photo.cosplayer ?? "",
    width: photo.width,
    height: photo.height,
    file_size_bytes: null,
    views: 0,
    downloads: 0,
    vitrine_pinned: false,
    vitrine_order: null,
    vitrine_hidden: false,
    vitrine_included: false,
    album_order: null,
    created_at: new Date(0).toISOString()
  };
}

export default async function UserProfilePage({ params }: UserProfilePageProps) {
  const { id } = await params;
  const viewer = await requireActiveUser();

  if (!viewer) {
    redirect(`/login?redirectTo=${encodeURIComponent(`/user/${id}`)}`);
  }

  const profile =
    (await getUserProfileById(id)) ??
    (viewer.id === id && viewer.status === "active" ? profileToPublicUserProfile(viewer) : null);

  if (!profile) {
    notFound();
  }

  const isOwnProfileCandidate = viewer.id === id;
  const [favorites, currentProfile, linkedCosplayer, avatar, cosplayerPhotos, siteOwner] = await Promise.all([
    getUserFavorites(id),
    getCurrentProfile(),
    resolveUserProfileCardData(profile),
    resolveUserAvatar(profile),
    isOwnProfileCandidate && profile.linked_cosplayer_slug
      ? listCosplayerPhotosForAvatarEditor(profile.linked_cosplayer_slug, profile.avatar_photo_id)
      : Promise.resolve([]),
    getSiteOwnerPublicProfile()
  ]);
  const isOwnProfile = currentProfile?.id === id;
  const photos = favorites
    .map((favorite) => (favorite.photos ? mapFavoritePhotoToGalleryPhoto(favorite.photos) : null))
    .filter((photo): photo is Photo => Boolean(photo));

  const showCosplayManager =
    canAccessCosplayManager(currentProfile) &&
    Boolean(profile.linked_cosplayer_slug && isSayuriLlyCosplayerSlug(profile.linked_cosplayer_slug));

  return (
    <UserProfileView
      profile={profile}
      photos={photos}
      isOwnProfile={isOwnProfile}
      currentEmail={isOwnProfile ? currentProfile?.email ?? null : null}
      linkedCosplayer={linkedCosplayer}
      avatar={avatar}
      cosplayerPhotos={cosplayerPhotos}
      showCosplayManager={showCosplayManager}
      cosplayManagerHref={`/cosplayer/${COSPLAY_OWNER_SLUG}/cosplay`}
      siteOwner={siteOwner}
    />
  );
}
