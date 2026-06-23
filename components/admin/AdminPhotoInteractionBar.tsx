"use client";

import { useAdminDragReorder } from "@/hooks/AdminDragReorderContext";
import { ToggleSwitchField } from "@/components/ui/ToggleSwitch";

type AdminPhotoInteractionBarProps = {
  selectionModeEnabled: boolean;
  onSelectionModeChange: (enabled: boolean) => void;
  showReorder?: boolean;
  className?: string;
};

export function AdminPhotoInteractionBar({
  selectionModeEnabled,
  onSelectionModeChange,
  showReorder = true,
  className = ""
}: AdminPhotoInteractionBarProps) {
  const { dragReorderEnabled, setDragReorderEnabled } = useAdminDragReorder();

  function handleSelectionToggle() {
    const next = !selectionModeEnabled;

    if (next) {
      setDragReorderEnabled(false);
    }

    onSelectionModeChange(next);
  }

  function handleReorderToggle() {
    const next = !dragReorderEnabled;

    if (next) {
      onSelectionModeChange(false);
    }

    setDragReorderEnabled(next);
  }

  return (
    <div className={`flex flex-wrap items-center justify-end gap-3 ${className}`}>
      <ToggleSwitchField
        label="Selecionar"
        labelClassName="text-foreground/40"
        checked={selectionModeEnabled}
        onChange={handleSelectionToggle}
        ariaLabel={selectionModeEnabled ? "Desativar seleção de fotos" : "Ativar seleção de fotos"}
        trackClassName={
          selectionModeEnabled ? "border-accent/45 bg-accent/20" : "border-foreground/10 bg-foreground/[0.04]"
        }
      />

      {showReorder ? (
        <ToggleSwitchField
          label="Reordenar"
          labelClassName="text-foreground/40"
          checked={dragReorderEnabled}
          onChange={handleReorderToggle}
          ariaLabel={dragReorderEnabled ? "Desativar reordenar fotos" : "Ativar reordenar fotos"}
          trackClassName={
            dragReorderEnabled ? "border-accent/45 bg-accent/20" : "border-foreground/10 bg-foreground/[0.04]"
          }
        />
      ) : null}
    </div>
  );
}
