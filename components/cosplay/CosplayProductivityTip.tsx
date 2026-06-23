"use client";

import { getDailyProductivityTip } from "@/lib/cosplay/cosplayHelpContent";

function TipBulbIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-[#ffb7d5]/75" fill="none" aria-hidden="true">
      <path
        d="M9 18h6M10 21h4M12 3a5.5 5.5 0 0 0-3.5 9.8V15h7v-2.2A5.5 5.5 0 0 0 12 3Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CosplayProductivityTip() {
  const tip = getDailyProductivityTip();

  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#ffb7d5]/12 bg-[#ffb7d5]/5 px-4 py-3 max-sm:flex-col max-sm:items-start max-sm:gap-2">
      <TipBulbIcon />
      <p className="text-xs leading-relaxed text-foreground/55">{tip}</p>
    </div>
  );
}
