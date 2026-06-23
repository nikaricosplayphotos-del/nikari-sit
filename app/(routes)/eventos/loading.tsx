export default function EventosLoading() {
  return (
    <section className="section-shell min-h-screen py-32">
      <div className="animate-pulse space-y-4">
        <div className="h-3 w-20 rounded bg-white/[0.06]" />
        <div className="h-10 w-64 max-w-full rounded-xl bg-white/[0.05]" />
        <div className="h-4 w-40 rounded bg-white/[0.04]" />
      </div>
      <div className="mx-auto mt-12 grid max-w-3xl grid-cols-4 gap-1 sm:grid-cols-3 sm:gap-2.5 lg:max-w-4xl lg:grid-cols-4 lg:gap-3">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="aspect-[4/5] animate-pulse rounded-lg bg-white/[0.04]" />
        ))}
      </div>
    </section>
  );
}
