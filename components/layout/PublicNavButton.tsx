import Link from "next/link";

type PublicNavButtonProps = {
  href: string;
  label: string;
  active: boolean;
};

export function PublicNavButton({ href, label, active }: PublicNavButtonProps) {
  return (
    <Link
      href={href}
      prefetch
      className={`nikari-nav-pill shrink-0 rounded-2xl border px-2.5 py-2 text-center font-display text-[8px] font-bold uppercase tracking-[0.14em] transition duration-200 sm:px-6 sm:py-3 sm:text-[10px] sm:tracking-[0.18em] md:px-7 md:py-3.5 md:text-[11px] md:tracking-[0.2em] ${
        active
          ? "border-accent/50 bg-accent/12 text-accent-soft shadow-accent-sm"
          : "border-foreground/10 bg-surface/90 text-foreground/85 hover:border-accent/25 hover:bg-accent/8 hover:text-foreground"
      }`}
    >
      {label}
    </Link>
  );
}
