import Link from "next/link";

type PageBackLinkProps = {
  href: string;
  label: string;
};

export function PageBackLink({ href, label }: PageBackLinkProps) {
  return (
    <Link
      href={href}
      className="mb-6 inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-foreground/[0.03] px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.14em] text-foreground/55 transition hover:border-accent/35 hover:text-accent"
    >
      <span aria-hidden>←</span>
      {label}
    </Link>
  );
}
