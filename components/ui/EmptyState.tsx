type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="glass-panel relative overflow-hidden rounded-3xl px-8 py-16 text-center">
      <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-accent/35 to-transparent" />
      <p className="font-display text-xl font-black uppercase tracking-[0.14em] text-gradient-steel">{title}</p>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-foreground/55">{description}</p>
    </div>
  );
}
