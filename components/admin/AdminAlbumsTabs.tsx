"use client";

import { useState } from "react";
import { AdminAlbumManager } from "@/components/admin/AdminAlbumManager";
import type { Event } from "@/lib/types";

type AlbumTab = "eventos" | "ensaios";

const TAB_META: Record<AlbumTab, { label: string; description: string }> = {
  eventos: {
    label: "Eventos",
    description: "Álbuns de eventos com a mesma visualização e gestão da Galeria."
  },
  ensaios: {
    label: "Ensaios",
    description: "Álbuns de ensaios com a mesma visualização e gestão da Galeria."
  }
};

const TAB_ORDER: readonly AlbumTab[] = ["eventos", "ensaios"];

type AdminAlbumsTabsProps = {
  eventos: Event[];
  ensaios: Event[];
  initialTab?: AlbumTab;
};

export function AdminAlbumsTabs({ eventos, ensaios, initialTab = "eventos" }: AdminAlbumsTabsProps) {
  const [activeTab, setActiveTab] = useState<AlbumTab>(initialTab);

  function handleSelect(tab: AlbumTab) {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/admin/albuns?tab=${tab}`);
    }
  }

  const events = activeTab === "eventos" ? eventos : ensaios;
  const meta = TAB_META[activeTab];

  return (
    <div>
      <div className="mb-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {TAB_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => handleSelect(id)}
            className={`min-h-10 rounded-full px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] transition sm:py-2 ${
              activeTab === id
                ? "border border-[#ff6600]/35 bg-[#ff6600]/20 text-[#ff6600]"
                : "border border-white/10 bg-white/[0.02] text-white/45 hover:text-white/75"
            }`}
          >
            {TAB_META[id].label}
          </button>
        ))}
      </div>

      <AdminAlbumManager
        key={activeTab}
        events={events}
        title={meta.label}
        description={meta.description}
        albumType={activeTab}
      />
    </div>
  );
}
