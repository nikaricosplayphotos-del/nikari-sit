export const PlatformAvailabilityState = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  MAINTENANCE: "maintenance",
} as const;

export type PlatformAvailabilityState =
  (typeof PlatformAvailabilityState)[keyof typeof PlatformAvailabilityState];

/** Maps the persisted maintenance flag to the platform availability state. */
export function resolvePlatformState(maintenanceEnabled: boolean): PlatformAvailabilityState {
  return maintenanceEnabled
    ? PlatformAvailabilityState.MAINTENANCE
    : PlatformAvailabilityState.ACTIVE;
}

export function isMaintenanceState(state: PlatformAvailabilityState): boolean {
  return state === PlatformAvailabilityState.MAINTENANCE;
}

type PlatformStateConfig = {
  label: string;
  headline: string;
  description: string;
  actionLabel: string;
  actionAria: string;
  tone: "active" | "inactive" | "maintenance";
};

export const PLATFORM_STATE_CONFIG: Record<PlatformAvailabilityState, PlatformStateConfig> = {
  [PlatformAvailabilityState.ACTIVE]: {
    label: "ATIVO",
    headline: "Plataforma aberta ao público",
    description:
      "Visitantes podem navegar normalmente. Ative o modo de manutenção quando precisar realizar deploys ou alterações críticas.",
    actionLabel: "Entrar em manutenção",
    actionAria: "Ativar modo de manutenção e restringir acesso público",
    tone: "active",
  },
  [PlatformAvailabilityState.INACTIVE]: {
    label: "INATIVO",
    headline: "Plataforma desligada",
    description: "O sistema está completamente indisponível para visitantes e administradores.",
    actionLabel: "Ligar sistema",
    actionAria: "Ativar plataforma",
    tone: "inactive",
  },
  [PlatformAvailabilityState.MAINTENANCE]: {
    label: "MODO DE MANUTENÇÃO",
    headline: "Plataforma fechada ao público",
    description:
      "Somente contas administrativas podem navegar. O acesso público via /login permanece bloqueado; use /admin para entrar.",
    actionLabel: "Sair do modo de manutenção",
    actionAria: "Desativar modo de manutenção e reabrir acesso público",
    tone: "maintenance",
  },
};

export function getNextMaintenanceEnabled(state: PlatformAvailabilityState): boolean {
  return state === PlatformAvailabilityState.ACTIVE;
}
