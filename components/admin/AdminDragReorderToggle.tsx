"use client";

import { useAdminDragReorder } from "@/hooks/AdminDragReorderContext";
import { ToggleSwitchField } from "@/components/ui/ToggleSwitch";

type AdminDragReorderToggleProps = {
  className?: string;
};

export function AdminDragReorderToggle({ className = "" }: AdminDragReorderToggleProps) {
  const { dragReorderEnabled, toggleDragReorder } = useAdminDragReorder();

  return (
    <ToggleSwitchField
      className={className}
      label="Reordenar"
      labelClassName="text-white/40"
      checked={dragReorderEnabled}
      onChange={toggleDragReorder}
      ariaLabel={dragReorderEnabled ? "Desativar arrastar fotos" : "Ativar arrastar fotos"}
      trackClassName={
        dragReorderEnabled ? "border-[#ff6600]/45 bg-[#ff6600]/20" : "border-white/10 bg-white/[0.04]"
      }
    />
  );
}
