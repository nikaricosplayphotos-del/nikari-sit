export default function CosplayProjectLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="h-4 w-24 rounded bg-white/5" />
          <div className="h-8 w-56 rounded-lg bg-white/8" />
          <div className="h-4 w-40 rounded bg-white/5" />
        </div>
        <div className="h-10 w-36 rounded-xl bg-white/8" />
      </div>
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-10 w-24 shrink-0 rounded-xl bg-white/5" />
        ))}
      </div>
      <div className="min-h-[50vh] rounded-2xl border border-white/10 bg-black/20" />
    </div>
  );
}
