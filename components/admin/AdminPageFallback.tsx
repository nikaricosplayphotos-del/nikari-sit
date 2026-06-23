type AdminPageFallbackProps = {
  variant?: "grid" | "dashboard" | "panel";
};

export function AdminPageFallback({ variant = "grid" }: AdminPageFallbackProps) {
  if (variant === "dashboard") {
    return (
      <div className="admin-dashboard mx-auto max-w-[1400px] animate-pulse space-y-5">
        <div className="h-36 rounded-[1.75rem] border border-white/10 bg-white/[0.04]" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 rounded-2xl border border-white/10 bg-white/[0.04]" />
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-12">
          <div className="h-80 rounded-2xl border border-white/10 bg-white/[0.04] xl:col-span-7" />
          <div className="h-80 rounded-2xl border border-white/10 bg-white/[0.04] xl:col-span-5" />
        </div>
      </div>
    );
  }

  if (variant === "panel") {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-64 rounded-2xl border border-white/10 bg-white/[0.04]" />
        <div className="h-40 rounded-2xl border border-white/10 bg-white/[0.04]" />
      </div>
    );
  }

  return (
    <div className="animate-pulse space-y-5">
      <div className="grid justify-items-start gap-2.5 sm:gap-3 [grid-template-columns:repeat(auto-fill,8.5rem)] sm:[grid-template-columns:repeat(auto-fill,9.5rem)] md:[grid-template-columns:repeat(auto-fill,10.5rem)] lg:[grid-template-columns:repeat(auto-fill,15.5rem)] xl:[grid-template-columns:repeat(auto-fill,16.5rem)]">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="aspect-[4/5] rounded-2xl border border-white/10 bg-white/[0.04]" />
        ))}
      </div>
    </div>
  );
}
