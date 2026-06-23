import "../styles/badges.css";

type ProfileCollaboratorBadgeProps = {
  label?: string;
  className?: string;
  /** Badge destacado (padrão card Colaborador). */
  hero?: boolean;
};

/** Badge Colaborador premium — componente compartilhado entre perfis Colaborador. */
export function ProfileCollaboratorBadge({ label = "Colaborador", className = "", hero = false }: ProfileCollaboratorBadgeProps) {
  return (
    <span className={`collaborator-badge${hero ? " collaborator-badge--hero" : ""} ${className}`.trim()}>
      {hero ? <span className="collaborator-badge__shine" aria-hidden /> : null}
      <span className="collaborator-badge__text">{label}</span>
    </span>
  );
}
