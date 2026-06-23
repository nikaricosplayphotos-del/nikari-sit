"use client";

import { useState, type ReactNode } from "react";
import { AdminConfigTools } from "@/components/admin/AdminConfigTools";
import { StorageCleanupPanel } from "@/components/admin/StorageCleanupPanel";

export type SettingsTab = "maintenance" | "storage" | "tools";

const TAB_ORDER: { id: SettingsTab; label: string }[] = [
  { id: "maintenance", label: "Manutenção" },
  { id: "storage", label: "Armazenamento" },
  { id: "tools", label: "Cache & Ferramentas" }
];

type AdminSettingsTabsProps = {
  maintenance: ReactNode;
  initialTab?: SettingsTab;
};

export function AdminSettingsTabs({ maintenance, initialTab = "maintenance" }: AdminSettingsTabsProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>(initialTab);

  function handleSelect(tab: SettingsTab) {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `/admin/configuracoes?tab=${tab}`);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-black uppercase tracking-[0.12em] text-foreground">Configurações</h1>
        <p className="mt-2 text-sm text-foreground/40">Manutenção, armazenamento e ferramentas do sistema.</p>
      </div>

      <div className="mb-5 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
        {TAB_ORDER.map(({ id, label }) => (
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
            {label}
          </button>
        ))}
      </div>

      {/* Manutenção fica montada para preservar o estado do toggle ao alternar abas. */}
      <div hidden={activeTab !== "maintenance"}>{maintenance}</div>

      {/* Armazenamento e ferramentas montam só quando a aba abre (carga sob demanda). */}
      {activeTab === "storage" ? <StorageCleanupPanel /> : null}
      {activeTab === "tools" ? <AdminConfigTools /> : null}
    </div>
  );
}
