type AdminNavBadgeProps = {
  count: number;
  className?: string;
};

export function AdminNavBadge({ count, className = "" }: AdminNavBadgeProps) {
  if (count <= 0) {
    return null;
  }

  const label = count > 99 ? "99+" : String(count);

  return (
    <span
      className={`inline-flex min-h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-full bg-accent px-1.5 text-[10px] font-black leading-none text-[var(--accent-ink)] shadow-[0_0_12px_color-mix(in_srgb,var(--accent)_35%,transparent)] ${className}`.trim()}
      aria-label={`${count} conta(s) aguardando aprovação`}
    >
      {label}
    </span>
  );
}
