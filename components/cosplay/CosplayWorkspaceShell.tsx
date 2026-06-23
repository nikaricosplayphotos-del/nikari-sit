"use client";

import type { ReactNode } from "react";
import { CosplayHelpTip } from "./CosplayHelpTip";
import {
  cosplayWorkspaceShellBodyClass,
  cosplayWorkspaceShellClass,
  cosplayWorkspaceShellHeaderClass
} from "./cosplayUi";

type CosplayWorkspaceShellProps = {
  title: string;
  subtitle?: string;
  helpTitle?: string;
  helpContent?: ReactNode;
  subnav?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  dataTour?: string;
};

export function CosplayWorkspaceShell({
  title,
  subtitle,
  helpTitle,
  helpContent,
  subnav,
  children,
  className = "",
  bodyClassName = "",
  dataTour
}: CosplayWorkspaceShellProps) {
  return (
    <div className={`${cosplayWorkspaceShellClass} ${className}`} data-tour={dataTour}>
      <header className={cosplayWorkspaceShellHeaderClass}>
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground/90">{title}</h3>
            {helpTitle && helpContent ? (
              <CosplayHelpTip title={helpTitle} variant="spirit-blossom" trigger="both">
                {helpContent}
              </CosplayHelpTip>
            ) : null}
          </div>
          {subtitle ? <p className="text-xs text-foreground/40">{subtitle}</p> : null}
        </div>
      </header>

      {subnav ? <div className="border-b border-foreground/8 px-3 py-2.5 sm:px-4">{subnav}</div> : null}

      <div className={`${cosplayWorkspaceShellBodyClass} ${bodyClassName}`.trim()}>{children}</div>
    </div>
  );
}
