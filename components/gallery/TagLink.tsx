import Link from "next/link";
import { isGroupTag } from "@/lib/photos/groupPhoto";
import { GROUP_TAG_LINK_CLASS } from "@/lib/photos/tagColors";
import { formatVisibleTag } from "@/lib/photos/tags";

export function TagLink({ tag, onNavigate }: { tag: string; onNavigate?: () => void }) {
  const isGroup = isGroupTag(tag);
  const label = formatVisibleTag(tag);

  return (
    <Link
      href={`/busca?mode=tags&q=${encodeURIComponent(label)}`}
      prefetch={false}
      onClick={onNavigate}
      className={
        isGroup
          ? `rounded-full border px-3 py-1.5 text-xs font-semibold tracking-[0.04em] transition ${GROUP_TAG_LINK_CLASS}`
          : "rounded-full border border-accent/15 bg-accent/8 px-3 py-1.5 text-xs font-semibold tracking-[0.04em] text-accent-soft/78 transition hover:border-accent/40 hover:bg-accent/16 hover:text-foreground hover:shadow-accent-sm"
      }
    >
      {label}
    </Link>
  );
}
