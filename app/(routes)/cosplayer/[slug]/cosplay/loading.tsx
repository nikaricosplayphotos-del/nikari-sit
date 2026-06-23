export default function CosplayManagerLoading() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="space-y-3">
        <div className="h-8 w-56 rounded-lg bg-foreground/8" />
        <div className="h-4 w-72 max-w-full rounded bg-foreground/5" />
      </div>
      <div className="rounded-[1.35rem] border border-[#ffb7d5]/15 bg-[#ffb7d5]/5 p-8 sm:p-10">
        <div className="h-4 w-32 rounded bg-[#ffb7d5]/15" />
        <div className="mt-4 h-7 w-64 max-w-full rounded bg-foreground/8" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-foreground/5" />
        <div className="mt-6 h-11 w-40 rounded-xl bg-[#ffb7d5]/20" />
      </div>
      <div className="space-y-4">
        <div className="h-6 w-40 rounded bg-foreground/8" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div className="h-44 rounded-2xl bg-foreground/5" />
          <div className="h-44 rounded-2xl bg-foreground/5" />
        </div>
      </div>
    </div>
  );
}
