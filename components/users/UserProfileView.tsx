"use client";

import Link from "next/link";
import { useState } from "react";
import { CosplayManagerEntry } from "@/components/cosplay/CosplayManagerEntry";
import { GalleryGrid } from "@/components/gallery/GalleryGrid";
import { LinkedCosplayerProfileCard } from "@/components/users/LinkedCosplayerProfileCard";
import { SiteOwnerProfileLink } from "@/components/users/SiteOwnerProfileLink";
import { UnifiedCollaboratorUserProfileHeader } from "@/components/users/UnifiedCollaboratorUserProfileHeader";
import { UserAccountSettings } from "@/components/users/UserAccountSettings";
import { UserAvatar, UserProfileCardShell } from "@/components/users/UserAvatar";
import { UserAvatarEditor } from "@/components/users/UserAvatarEditor";
import type { LinkedCosplayerCardData } from "@/lib/users/linkedCosplayer";
import type { ResolvedUserAvatar, UserAvatarPhotoOption } from "@/lib/users/avatarPhoto";
import type { SiteOwnerPublicProfile } from "@/lib/site/owner";
import type { Photo, PublicUserProfile } from "@/lib/types";

const USER_PROFILE_CONTENT_CLASS = "mx-auto flex w-full max-w-4xl flex-col gap-6 sm:gap-8";

type UserProfileViewProps = {
  profile: PublicUserProfile;
  photos: Photo[];
  isOwnProfile: boolean;
  currentEmail?: string | null;
  linkedCosplayer?: LinkedCosplayerCardData | null;
  avatar: ResolvedUserAvatar;
  cosplayerPhotos?: UserAvatarPhotoOption[];
  showCosplayManager?: boolean;
  cosplayManagerHref?: string;
  siteOwner?: SiteOwnerPublicProfile | null;
};

function formatMemberSince(createdAt: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  }).format(new Date(createdAt));
}

/** Layout padrão de perfil da comunidade — avatar, nome, membro desde, favoritos. */
export function UserProfileView({
  profile,
  photos,
  isOwnProfile,
  currentEmail,
  linkedCosplayer,
  avatar,
  cosplayerPhotos = [],
  showCosplayManager = false,
  cosplayManagerHref,
  siteOwner = null
}: UserProfileViewProps) {
  const [avatarEditorOpen, setAvatarEditorOpen] = useState(false);
  const displayName = profile.display_name?.trim() || "Usuário NIKARI";
  const hasLinkedCosplayerAlbum =
    Boolean(profile.linked_cosplayer_slug?.trim()) && cosplayerPhotos.length > 0;
  const usesCustomAvatar = Boolean(profile.is_site_owner || profile.profile_theme_id?.trim()) && !hasLinkedCosplayerAlbum;
  const canEditAvatar = isOwnProfile && (usesCustomAvatar || hasLinkedCosplayerAlbum);
  const canTapAvatar = canEditAvatar;
  const isCollaboratorUnifiedProfile = Boolean(linkedCosplayer?.isCollaborator && linkedCosplayer.themeId);
  const roleBadge = profile.is_site_owner ? "Fotógrafo · Criador NIKARI" : null;

  return (
    <section className="section-shell py-24 md:py-28">
      <div className={USER_PROFILE_CONTENT_CLASS}>
        {isCollaboratorUnifiedProfile && linkedCosplayer ? (
          <UnifiedCollaboratorUserProfileHeader
            linkedCosplayer={linkedCosplayer}
            userIdentity={{
              displayName,
              memberSince: formatMemberSince(profile.created_at),
              avatar,
              isOwnProfile,
              canEditAvatar,
              onEditAvatar: () => setAvatarEditorOpen(true),
              currentEmail: isOwnProfile ? currentEmail : undefined,
              roleBadge
            }}
          />
        ) : (
          <>
            <UserProfileCardShell>
              <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
                <UserAvatar
                  name={displayName}
                  size="xl"
                  image={avatar.image}
                  editable={canTapAvatar}
                  onEdit={() => setAvatarEditorOpen(true)}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h1 className="font-display text-2xl font-black uppercase tracking-[0.08em] text-foreground sm:text-3xl">
                      {displayName}
                    </h1>

                    {isOwnProfile && currentEmail ? (
                      <UserAccountSettings
                        currentEmail={currentEmail}
                        canEditAvatar={canEditAvatar}
                        onEditAvatar={() => setAvatarEditorOpen(true)}
                      />
                    ) : null}
                  </div>

                  <p className="mt-2 text-sm text-foreground/50">
                    Membro desde {formatMemberSince(profile.created_at)}
                  </p>

                  {isOwnProfile ? (
                    <p className="mt-3 text-sm text-foreground/55">
                      Este é o seu perfil pessoal, apenas você e contas aprovadas podem ver seus favoritos.
                      {profile.is_site_owner ? (
                        <span className="mt-1 block text-accent-soft/80">Perfil destacado como fotógrafo e criador do site.</span>
                      ) : null}
                      {canEditAvatar ? " Toque no avatar ou use a engrenagem para alterar a foto." : null}
                      {canEditAvatar && usesCustomAvatar ? " Você pode enviar uma imagem do seu computador." : null}
                    </p>
                  ) : null}
                </div>
              </div>
            </UserProfileCardShell>

            {linkedCosplayer && !isOwnProfile ? <LinkedCosplayerProfileCard data={linkedCosplayer} /> : null}
          </>
        )}

        {showCosplayManager && cosplayManagerHref ? <CosplayManagerEntry href={cosplayManagerHref} /> : null}

        {isOwnProfile && siteOwner ? <SiteOwnerProfileLink owner={siteOwner} viewerProfileId={profile.id} /> : null}

        <div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-display text-[11px] font-black uppercase tracking-[0.34em] text-accent">
                Coleção pessoal
              </p>
              <h2 className="mt-2 font-display text-2xl font-black uppercase tracking-[0.08em] text-foreground md:text-3xl">
                Favoritos
              </h2>
            </div>

            {isOwnProfile ? (
              <Link href="/" className="text-xs font-bold uppercase tracking-[0.14em] text-accent hover:underline">
                Explorar vitrine
              </Link>
            ) : null}
          </div>

          <div className="mt-6 sm:mt-8">
            <GalleryGrid
              photos={photos}
              allowSelection={false}
              shellClassName="w-full"
              emptyTitle="Nenhum favorito ainda"
              emptyDescription={
                isOwnProfile
                  ? "Favorite fotos na vitrine ou galeria para montar sua coleção."
                  : "Este usuário ainda não favoritou fotos."
              }
            />
          </div>
        </div>
      </div>

      {canEditAvatar ? (
        <UserAvatarEditor
          open={avatarEditorOpen}
          onClose={() => setAvatarEditorOpen(false)}
          photos={cosplayerPhotos}
          initialPhotoId={avatar.photoId}
          initialCrop={avatar.crop}
          initialCustomImageUrl={profile.avatar_image_url ?? null}
          initialPreviewUrl={avatar.image?.src ?? null}
          mode={usesCustomAvatar ? "upload" : "album"}
          variant={
            linkedCosplayer?.themeId === "spirit-blossom"
              ? "spirit-blossom"
              : linkedCosplayer?.themeId === "abyssal-tide"
                ? "abyssal-tide"
                : "default"
          }
        />
      ) : null}
    </section>
  );
}
