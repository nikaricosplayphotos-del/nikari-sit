"use client";

import { memo, useLayoutEffect, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import { applyThemeTokensToElement, themeTokensToCssStyle } from "@/lib/effect-lab/themeStyle";
import { getDefaultThemeForThemeId } from "@/lib/effect-lab/themeSchemas";
import type { EffectLabThemeTokens } from "@/lib/effect-lab/types";
import type { ThemeId } from "@/lib/themes/types";
import { usePublishedThemeConfig } from "@/lib/themes/usePublishedThemeConfig";

type PublishedThemeRootProps = {
  themeId: ThemeId;
  draftTheme?: EffectLabThemeTokens | null;
  className?: string;
  children: ReactNode;
};

const StableThemeChildren = memo(
  function StableThemeChildren({ children }: { children: ReactNode }) {
    return children;
  },
  () => true
);

export function PublishedThemeRoot({ themeId, draftTheme, className, children }: PublishedThemeRootProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { config } = usePublishedThemeConfig(draftTheme ? null : themeId);
  const tokens = draftTheme ?? config?.theme ?? getDefaultThemeForThemeId(themeId);
  const tokenKey = useMemo(() => JSON.stringify(tokens), [tokens]);
  const initialStyle = useMemo(() => themeTokensToCssStyle(themeId, tokens), [themeId, tokenKey]);

  useLayoutEffect(() => {
    if (!ref.current) {
      return;
    }

    applyThemeTokensToElement(ref.current, themeId, tokens);
  }, [themeId, tokenKey, tokens]);

  return (
    <div
      ref={ref}
      className={className}
      style={initialStyle as CSSProperties}
      data-published-theme={themeId}
    >
      <StableThemeChildren>{children}</StableThemeChildren>
    </div>
  );
}
