/** Colaborador Abyssal Tide — skin oceânica (ecossistema de oceano profundo vivo). */
export const abyssalTideCollaboratorConfig = {
  id: "abyssal_tide",
  slug: "abyssal-tide",
  /** Opcional: coloque em public/collaborator/abyssal-tide/profile.png (ou .webp). null evita 404 até existir. */
  heroImage: null as string | null,
  heroImageAlt: "Abyssal Tide",
  heroImageObjectPosition: "50% 50%",
  eyebrow: "ADMINISTRADOR Ocean Tide",
  description:
    "Perfil lendário das profundezas. Correntes vivas, bioluminescência e um ecossistema oceânico inteiro — uma presença rara e hipnótica entre os cosplayers.",
  verifiedBadgeLabel: "🌊 Abyss Colaborador",
  memberSealLabel: "🌊 Ocean Tide",
  features: [
    { icon: "🌊", label: "Correntes Vivas" },
    { icon: "✨", label: "Bioluminescência" },
    { icon: "🦈", label: "Perfil Lendário" }
  ]
} as const;
