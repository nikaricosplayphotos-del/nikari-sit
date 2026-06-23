/** Colaborador Spirit Blossom — skin exclusiva sayuri_lly (Spirit Blossom Ahri). */
export const sayuriLlyCollaboratorConfig = {
  id: "sayuri_lly",
  slug: "sayuri-lly",
  /** Opcional: coloque em public/collaborator/sayuri-lly/profile.png (ou .webp). null evita 404 até existir. */
  heroImage: null as string | null,
  heroImageAlt: "Sayuri Spirit Blossom",
  heroImageObjectPosition: "52% 50%",
  eyebrow: "Colaborador Spirit Blossom",
  description:
    "Perfil lendário da plataforma. Energia espiritual, elegância etérea e galeria premium — uma presença única entre os cosplayers.",
  verifiedBadgeLabel: "✨ Blossom Colaborador",
  memberSealLabel: "🌸 Spirit Blossom",
  features: [
    { icon: "🌸", label: "Edição Sakura" },
    { icon: "✨", label: "Aura Espiritual" },
    { icon: "🦊", label: "Perfil Lendário" }
  ]
} as const;
