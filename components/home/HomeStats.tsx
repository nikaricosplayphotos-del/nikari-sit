import { buildHomeStats } from "@/lib/home/stats";
import type { Event } from "@/lib/types";

export function HomeStats({
  events,
  photoCount,
  searchableTagCount
}: {
  events: Event[];
  photoCount: number;
  searchableTagCount: number;
}) {
  const stats = buildHomeStats(events, { photoCount, searchableTagCount });

  return (
    <section className="section-cv-auto relative z-0 border-b border-foreground/5 bg-black py-6 sm:py-10">
      <div className="section-shell grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-foreground/10 bg-surface-elevated px-3 py-3 text-center shadow-[var(--shadow-card)] sm:rounded-2xl sm:px-6 sm:py-6"
          >
            <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg border border-accent/20 bg-accent/10 text-accent sm:h-10 sm:w-10 sm:rounded-xl [&_svg]:h-4 [&_svg]:w-4 sm:[&_svg]:h-5 sm:[&_svg]:w-5">
              {stat.icon}
            </div>
            <p className="mt-2 font-display text-lg font-black tracking-[0.04em] text-foreground sm:mt-4 sm:text-2xl sm:tracking-[0.06em]">
              {stat.value}
            </p>
            <p className="mt-0.5 text-[10px] leading-tight text-muted sm:mt-1 sm:text-xs">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
