import type { ReactNode } from "react";
import {
  getUsageLevel,
  getUsagePercentage,
  USAGE_WARNING_THRESHOLD,
  usageLevelStyles
} from "@/lib/admin/usageLevel";

type UsageLevelBarProps = {
  label: string;
  used: number;
  total: number;
  formatAmount: (value: number) => string;
  summary?: string;
  helper?: string;
  warningMessage?: string;
  criticalMessage?: string;
  footer?: ReactNode;
};

export function UsageLevelBar({
  label,
  used,
  total,
  formatAmount,
  summary,
  helper,
  warningMessage,
  criticalMessage,
  footer
}: UsageLevelBarProps) {
  const percentage = getUsagePercentage(used, total);
  const level = getUsageLevel(percentage);
  const styles = usageLevelStyles[level];
  const levelMessage =
    level === "critical" ? criticalMessage : level === "warning" ? warningMessage : null;

  return (
    <div className={`rounded-2xl border bg-surface p-5 transition-colors duration-500 ${styles.card}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="whitespace-nowrap font-display text-sm font-black uppercase tracking-[0.14em] text-foreground">{label}</p>
            <span
              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.12em] ${styles.badge}`}
            >
              {styles.badgeLabel}
            </span>
          </div>
          {summary ? <p className="mt-1 text-xs text-foreground/40">{summary}</p> : null}
          {helper ? <p className="mt-0.5 text-[11px] text-foreground/28">{helper}</p> : null}
        </div>
        <p className="shrink-0 whitespace-nowrap text-right text-xs font-bold text-foreground/60">
          {formatAmount(used)} / {formatAmount(total)}
        </p>
      </div>

      <div className="relative mt-5 h-2 overflow-hidden rounded-full bg-foreground/10">
        {level !== "safe" ? (
          <div
            className="pointer-events-none absolute inset-y-0 left-0 rounded-full opacity-30"
            style={{
              width: `${USAGE_WARNING_THRESHOLD}%`,
              background:
                level === "critical"
                  ? "linear-gradient(90deg, color-mix(in srgb, var(--warning) 35%, transparent), color-mix(in srgb, var(--warning) 8%, transparent))"
                  : "linear-gradient(90deg, color-mix(in srgb, var(--warning) 20%, transparent), transparent)"
            }}
          />
        ) : null}
        <div
          className={`relative h-full rounded-full transition-[width] duration-700 ${styles.bar}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <p className={`text-xs ${styles.percentage}`}>{percentage}% utilizado</p>
        {level !== "safe" ? (
          <p className="text-right text-[10px] font-bold uppercase tracking-[0.1em] text-foreground/25">
            Alerta aos {USAGE_WARNING_THRESHOLD}%
          </p>
        ) : null}
      </div>

      {levelMessage ? (
        <p className={`mt-3 rounded-xl border px-3 py-2.5 text-xs leading-relaxed ${styles.messageBox}`}>
          {levelMessage}
        </p>
      ) : null}

      {footer ? <div className="mt-3">{footer}</div> : null}
    </div>
  );
}
