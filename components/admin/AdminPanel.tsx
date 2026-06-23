import type { ReactNode } from "react";

type AdminPanelProps = {
  children: ReactNode;
  className?: string;
  glow?: "none" | "orange" | "violet" | "sky";
};

const glowClass = {
  none: "",
  orange: "admin-panel-glow-orange",
  violet: "admin-panel-glow-violet",
  sky: "admin-panel-glow-sky"
} as const;

export function AdminPanel({ children, className = "", glow = "none" }: AdminPanelProps) {
  return (
    <div className={`admin-panel ${glowClass[glow]} ${className}`.trim()}>
      {children}
    </div>
  );
}

type AdminSectionHeaderProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function AdminSectionHeader({ title, description, action }: AdminSectionHeaderProps) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-display text-sm font-black uppercase tracking-[0.14em] text-white">{title}</h2>
        {description ? <p className="mt-1 text-sm text-white/40">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
