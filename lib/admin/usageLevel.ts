export type UsageLevel = "safe" | "warning" | "critical";

export const USAGE_WARNING_THRESHOLD = 70;
export const USAGE_CRITICAL_THRESHOLD = 90;

export function getUsageLevel(percentage: number): UsageLevel {
  if (percentage >= USAGE_CRITICAL_THRESHOLD) {
    return "critical";
  }

  if (percentage >= USAGE_WARNING_THRESHOLD) {
    return "warning";
  }

  return "safe";
}

export function getUsagePercentage(used: number, total: number) {
  if (total <= 0) {
    return 0;
  }

  return Math.min(100, Math.round((used / total) * 100));
}

export const usageLevelStyles: Record<
  UsageLevel,
  {
    card: string;
    badge: string;
    badgeLabel: string;
    bar: string;
    percentage: string;
    messageBox: string;
  }
> = {
  safe: {
    card: "border-sky-400/25 bg-gradient-to-br from-[#121212] via-[#0d1218] to-[#0a1018] shadow-[0_0_32px_rgba(56,189,248,0.08)]",
    badge: "border-sky-400/35 bg-sky-400/10 text-sky-300",
    badgeLabel: "Uso normal",
    bar: "bg-gradient-to-r from-sky-400 via-sky-500 to-blue-500 shadow-[0_0_22px_rgba(56,189,248,0.45)]",
    percentage: "text-sky-300/80",
    messageBox: "border-white/[0.06] bg-black/25 text-white/55"
  },
  warning: {
    card: "border-amber-400/30 bg-gradient-to-br from-[#121212] via-[#14110d] to-[#1a1408] shadow-[0_0_32px_rgba(251,191,36,0.08)]",
    badge: "border-amber-400/35 bg-amber-400/10 text-amber-300",
    badgeLabel: "Atenção",
    bar: "bg-gradient-to-r from-amber-400 via-[#ff8c1a] to-[#ff6600] shadow-[0_0_22px_rgba(251,191,36,0.5)]",
    percentage: "text-amber-300/80",
    messageBox: "border-amber-400/15 bg-amber-400/[0.06] text-amber-100/75"
  },
  critical: {
    card: "border-red-400/35 bg-gradient-to-br from-[#121212] via-[#160d0d] to-[#1f0a0a] shadow-[0_0_36px_rgba(248,113,113,0.12)]",
    badge: "border-red-400/40 bg-red-500/12 text-red-300",
    badgeLabel: "Limite crítico",
    bar: "bg-gradient-to-r from-red-500 via-[#ff5a1f] to-amber-400 shadow-[0_0_24px_rgba(239,68,68,0.55)]",
    percentage: "text-red-300/85",
    messageBox: "border-red-400/15 bg-red-500/[0.08] text-red-100/75"
  }
};
