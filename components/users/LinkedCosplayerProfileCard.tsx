"use client";

import { CosplayerProfile } from "@/components/gallery/CosplayerProfile";
import { CollaboratorProfileHeader } from "@/collaborator";
import type { LinkedCosplayerCardData } from "@/lib/users/linkedCosplayer";

type LinkedCosplayerProfileCardProps = {
  data: LinkedCosplayerCardData;
};

export function LinkedCosplayerProfileCard({ data }: LinkedCosplayerProfileCardProps) {
  return (
    <div className="mb-8">
      {data.isCollaborator ? (
        <CollaboratorProfileHeader slug={data.slug} cosplayer={data.cosplayer} profile={data.profile} />
      ) : (
        <CosplayerProfile cosplayer={data.cosplayer} profile={data.profile} />
      )}
    </div>
  );
}
