import { UsageLevelBar } from "@/components/admin/UsageLevelBar";

type StorageBarProps = {
  usedBytes: number;
  totalBytes: number;
  fileCount?: number;
  photoCount?: number;
  label?: string;
};

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatStorageSummary(photoCount: number | undefined, fileCount: number) {
  if (photoCount !== undefined) {
    return `${photoCount.toLocaleString("pt-BR")} fotos · ${fileCount.toLocaleString("pt-BR")} arquivos no bucket`;
  }

  return `${fileCount.toLocaleString("pt-BR")} arquivos no bucket`;
}

export function StorageBar({
  usedBytes,
  totalBytes,
  fileCount = 0,
  photoCount,
  label = "Backblaze B2"
}: StorageBarProps) {
  return (
    <UsageLevelBar
      label={label}
      used={usedBytes}
      total={totalBytes}
      formatAmount={formatBytes}
      summary={formatStorageSummary(photoCount, fileCount)}
      helper={photoCount !== undefined ? "Cada foto gera original + preview no bucket." : undefined}
      warningMessage="O bucket passou de 70% do limite. Considere excluir fotos antigas ou aumentar o plano no Backblaze."
      criticalMessage="Espaço quase esgotado. Novos uploads podem falhar em breve — libere espaço ou aumente o limite."
    />
  );
}
