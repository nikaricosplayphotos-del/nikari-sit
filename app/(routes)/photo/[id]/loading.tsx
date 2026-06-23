export default function PhotoLoading() {
  return (
    <section className="section-shell min-h-screen px-4 pb-16 pt-28">
      <div className="mx-auto w-fit animate-pulse rounded-2xl border border-foreground/10 bg-foreground/[0.03] p-1.5 sm:p-2">
        <div className="aspect-[4/5] w-[200px] rounded-xl bg-white/[0.05] sm:w-[250px] md:w-[280px]" />
      </div>
      <div className="mt-6 animate-pulse space-y-3">
        <div className="h-3 w-24 rounded bg-white/[0.05]" />
        <div className="h-8 w-56 max-w-full rounded-lg bg-white/[0.04]" />
      </div>
    </section>
  );
}
