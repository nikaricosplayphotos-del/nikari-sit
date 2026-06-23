import type { ReactNode } from "react";

type MetricAccent = "brand" | "sky" | "violet" | "emerald";

type MetricCardProps = {
  label: string;
  value: string | number;
  helper?: string;
  icon: ReactNode;
  showTrend?: boolean;
  accent?: MetricAccent;
};

const accentStyles: Record<MetricAccent, string> = {
  brand: "border-accent/20 bg-accent/10 text-accent",
  sky: "border-sky-400/20 bg-sky-400/10 text-sky-400",
  violet: "border-violet-400/20 bg-violet-400/10 text-violet-300",
  emerald: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
};

export function MetricCard({
  label,
  value,
  helper,
  icon,
  showTrend = false,
  accent = "brand"
}: MetricCardProps) {
  return (
    <article className="admin-metric-card">
      <div className="flex items-start justify-between gap-4">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${accentStyles[accent]}`}>
          {icon}
        </div>
        {showTrend ? <span className="text-xs text-success">↗</span> : null}
      </div>
      <p className="mt-5 font-display text-3xl font-black tracking-[0.06em] text-foreground">{value}</p>
      <p className="mt-1 text-sm text-foreground/45">{label}</p>
      {helper ? <p className="mt-2 text-xs text-foreground/40">{helper}</p> : null}
    </article>
  );
}
