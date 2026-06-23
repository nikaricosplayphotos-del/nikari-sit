export default function AdminLoading() {
  return (
    <div className="animate-pulse space-y-5">
      <div className="h-8 w-48 rounded-xl bg-white/[0.06]" />
      <div className="h-4 w-72 rounded-lg bg-white/[0.04]" />
      <div className="grid justify-items-start gap-2.5 sm:gap-3 [grid-template-columns:repeat(auto-fill,8.5rem)] sm:[grid-template-columns:repeat(auto-fill,9.5rem)] md:[grid-template-columns:repeat(auto-fill,10.5rem)] lg:[grid-template-columns:repeat(auto-fill,15.5rem)] xl:[grid-template-columns:repeat(auto-fill,16.5rem)]">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="aspect-[4/5] rounded-2xl border border-white/10 bg-white/[0.04]" />
        ))}
      </div>
    </div>
  );
}
