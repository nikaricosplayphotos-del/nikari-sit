import { ProfileCollaboratorBadge } from "@/collaborator/shared/components/ProfileCollaboratorBadge";

type ProfileCosplayerCollaboratorMetaProps = {
  collaboratorLabel?: string;
  className?: string;
};

/** Padrão COSPLAYER + Colaborador — reutilizável em futuros perfis premium. */
export function ProfileCosplayerCollaboratorMeta({ collaboratorLabel = "Colaborador", className = "" }: ProfileCosplayerCollaboratorMetaProps) {
  return (
    <div className={`collaborator-card-meta-row flex flex-wrap items-center ${className}`.trim()}>
      <p className="collaborator-card-label">Cosplayer</p>
      <span className="collaborator-card-meta-divider" aria-hidden />
      <ProfileCollaboratorBadge label={collaboratorLabel} hero />
    </div>
  );
}
