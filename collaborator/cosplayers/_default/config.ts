import type { CollaboratorCosplayerConfig } from "@/collaborator/shared/types";

/** Config padrão — usada por novos perfis Colaborador até ter pasta customizada. */
export const defaultCollaboratorConfig: CollaboratorCosplayerConfig = {
  id: "_default",
  slug: "",
  eyebrow: "Colaborador",
  description:
    "Parceiro criativo da plataforma. Presença recorrente em ensaios e eventos, co-criando histórias visuais com o estúdio.",
  verifiedBadgeLabel: "✦ Verified",
  memberSealLabel: "✦ COLABORADOR ✦",
  memberSealSubLabel: "Part of the creative team",
  features: [
    { icon: "★", label: "Parceria Criativa" },
    { icon: "◆", label: "Perfil Verificado" },
    { icon: "◉", label: "Parte da Comunidade" }
  ]
};
