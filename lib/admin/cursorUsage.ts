export type CursorComposerUsageSnapshot = {
  usedPercent: number;
  limitPercent: number;
};

function parsePercent(value: string | undefined, fallback: number) {
  if (!value?.trim()) {
    return fallback;
  }

  const parsed = Number(value.replace(",", "."));

  if (!Number.isFinite(parsed) || parsed < 0) {
    return fallback;
  }

  return Math.min(100, parsed);
}

export function getCursorComposerUsageFromSettings(usedPercentRaw: string) {
  return {
    usedPercent: parsePercent(usedPercentRaw, 0),
    limitPercent: 100
  } satisfies CursorComposerUsageSnapshot;
}

export function formatCursorPercent(value: number) {
  return `${Math.round(value)}%`;
}
