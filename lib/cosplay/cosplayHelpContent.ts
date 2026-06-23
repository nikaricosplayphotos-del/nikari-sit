export const COSPLAY_PROGRESS_HELP = {
  title: "Evolução do Cosplay",
  body: `Esta porcentagem representa o progresso geral do projeto. Ela é calculada automaticamente com base nas categorias de construção que você utilizar — materiais, tecidos, peruca, maquiagem e compras — divididas igualmente entre as seções ativas.`
};

export const COSPLAY_REFERENCES_HELP = {
  title: "Referências",
  body: "Organize referências por categoria, selecione e abra o Estudo Visual em tela cheia para anotar, criar pins e planejar seu cosplay."
};

export const COSPLAY_STUDY_MODE_HELP = {
  title: "Estudo Visual",
  body: "Workspace em tela cheia para analisar referências com anotações, pins numerados e desenho sobre a imagem."
};

export const COSPLAY_PRIMARY_REFERENCE_HELP = {
  title: "Referência Principal",
  body: "Esta imagem será utilizada como capa e identidade visual principal do projeto — hero, dashboard e previews."
};

export const COSPLAY_COMPARISONS_HELP = {
  title: "Estudo Visual",
  body: "Estudos salvos com layout, pins e anotações. Reabra para continuar exatamente de onde parou."
};

export const COSPLAY_WORKSPACE_HELP = {
  title: "Modo Estudo",
  body: "Permite analisar múltiplas referências simultaneamente sem sair da tela de referências."
};

export const COSPLAY_TASKS_HELP = {
  title: "Tarefas",
  body: "Organize etapas da construção no quadro Kanban. Mover tarefas para concluído ajuda a acompanhar o ritmo do projeto."
};

export const COSPLAY_PRODUCTIVITY_TIPS = [
  "Dica: organize referências por categoria para facilitar a consulta.",
  "Dica: comparações ajudam a identificar diferenças antes da fase final.",
  "Dica: mantenha suas tarefas atualizadas para acompanhar melhor a evolução do projeto.",
  "Dica: marque materiais como comprados na Construção para refletir no progresso."
] as const;

export function getDailyProductivityTip() {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  return COSPLAY_PRODUCTIVITY_TIPS[dayIndex % COSPLAY_PRODUCTIVITY_TIPS.length];
}

export type OnboardingStep = {
  id: string;
  title: string;
  description: string;
  target: string;
  tab?: "visao-geral" | "construcao" | "referencias" | "tarefas";
  skipIfMissing?: boolean;
};

export const COSPLAY_PROJECT_ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "hero",
    target: "[data-tour='hero']",
    title: "Visão do projeto",
    description:
      "Tags de tipo e objetivo, nome do personagem, mídia e status atual — tudo que identifica seu cosplay num relance."
  },
  {
    id: "hero-metrics",
    target: "[data-tour='hero-metrics']",
    title: "Métricas rápidas",
    description:
      "Ícones com progresso de materiais, tecidos, peruca, maquiagem e total de referências. Só aparecem quando há itens cadastrados.",
    skipIfMissing: true
  },
  {
    id: "hero-status",
    target: "[data-tour='hero-status']",
    title: "Fase do projeto",
    description: "Acompanhe Planejamento, Iniciado e Finalizado. Azul quando em andamento, verde quando concluído."
  },
  {
    id: "hero-aside",
    target: "[data-tour='hero-aside']",
    title: "Resumo lateral",
    description: "Próxima ação sugerida e última atividade do projeto, sempre visíveis no topo.",
    skipIfMissing: true
  },
  {
    id: "progress",
    target: "[data-tour='progress']",
    title: "Evolução do cosplay",
    description:
      "Progresso geral calculado pelas seções de construção ativas. Passe o mouse no ? para ver o detalhamento."
  },
  {
    id: "workspace-tabs",
    target: "[data-tour='workspace-tabs']",
    title: "Navegação",
    description: "Alterne entre Dashboard, Construção, Referências e Tarefas sem sair do projeto.",
    tab: "visao-geral"
  },
  {
    id: "next-action",
    target: "[data-tour='next-action']",
    title: "Próxima ação",
    description: "O painel destaca o passo mais útil agora — material pendente, referência faltando ou tarefa aberta.",
    tab: "visao-geral"
  },
  {
    id: "dashboard-grid",
    target: "[data-tour='dashboard-grid']",
    title: "Painéis do dashboard",
    description: "Construção, referências, orçamento e status do projeto em cards clicáveis para ir direto à seção.",
    tab: "visao-geral"
  },
  {
    id: "timeline",
    target: "[data-tour='timeline']",
    title: "Linha do tempo",
    description: "Histórico recente de tudo que aconteceu no projeto — clique em um item para abrir a área correspondente.",
    tab: "visao-geral"
  },
  {
    id: "construction-hub",
    target: "[data-tour='construction-hub']",
    title: "Construção",
    description: "Materiais, tecidos, peruca, maquiagem e cosplay — registre compras e marque itens concluídos.",
    tab: "construcao"
  },
  {
    id: "reference-hub",
    target: "[data-tour='reference-hub']",
    title: "Referências",
    description: "Organize por categoria, selecione imagens e abra o Estudo Visual para anotar e planejar.",
    tab: "referencias"
  },
  {
    id: "tasks-panel",
    target: "[data-tour='tasks-panel']",
    title: "Tarefas",
    description: "Quadro Kanban para etapas do projeto. Arraste cards entre colunas conforme avança.",
    tab: "tarefas"
  }
];

export function getOnboardingStorageKey(projectId: string) {
  return `nikari-cosplay-onboarding-v2-${projectId}`;
}

export function restartCosplayProjectOnboarding(projectId: string) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(getOnboardingStorageKey(projectId));
  window.dispatchEvent(new CustomEvent("cosplay-restart-onboarding", { detail: { projectId } }));
}
