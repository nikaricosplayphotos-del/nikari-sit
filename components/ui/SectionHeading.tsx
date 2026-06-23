type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
};

export function SectionHeading({ eyebrow, title, description }: SectionHeadingProps) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <p className="font-display text-xs font-bold uppercase tracking-[0.32em] text-accent-soft/78">{eyebrow}</p>
      <h1 className="mt-4 font-display text-4xl font-black uppercase tracking-[0.08em] text-gradient-steel md:text-6xl">
        {title}
      </h1>
      {description ? <p className="mt-5 text-base leading-8 text-foreground/56 md:text-lg">{description}</p> : null}
    </div>
  );
}
