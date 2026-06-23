import type { ReactNode } from "react";

type AuthPageShellProps = {
  heading: ReactNode;
  children: ReactNode;
  compact?: boolean;
};

export function AuthPageShell({ heading, children, compact = false }: AuthPageShellProps) {
  return (
    <section
      className={
        compact
          ? "section-shell flex min-h-dvh flex-col justify-center py-10 sm:py-16"
          : "section-shell flex min-h-[100dvh] flex-col justify-start pb-10 pt-[calc(4.25rem+1.25rem)] sm:min-h-screen sm:justify-center sm:py-28 sm:pt-28"
      }
    >
      {heading}
      <div className="mt-6 w-full sm:mt-10">{children}</div>
    </section>
  );
}
