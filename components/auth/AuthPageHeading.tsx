import type { ReactNode } from "react";

type AuthPageHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
};

export function AuthPageHeading({ eyebrow, title, description }: AuthPageHeadingProps) {
  return (
    <div className="mx-auto max-w-3xl px-1 text-center sm:px-0">
      <p className="font-display text-[10px] font-bold uppercase tracking-[0.22em] text-accent-soft/78 sm:text-xs sm:tracking-[0.32em]">
        {eyebrow}
      </p>
      <h1 className="mt-3 font-display text-3xl font-black uppercase tracking-[0.06em] text-gradient-steel sm:mt-4 sm:text-4xl sm:tracking-[0.08em] md:text-6xl">
        {title}
      </h1>
      {description ? (
        <p className="mt-4 text-sm leading-7 text-foreground/56 sm:mt-5 sm:text-base sm:leading-8 md:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}
