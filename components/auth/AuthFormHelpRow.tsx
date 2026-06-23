"use client";

import { AuthCommunityHelpTip } from "@/components/auth/AuthCommunityHelpTip";

type AuthFormHelpRowProps = {
  variant: "signup" | "login";
  label: string;
};

export function AuthFormHelpRow({ variant, label }: AuthFormHelpRowProps) {
  return (
    <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-foreground/8 bg-foreground/[0.02] px-3.5 py-3 sm:justify-center sm:gap-2 sm:px-3 sm:py-2.5">
      <span className="min-w-0 flex-1 text-left text-xs font-semibold leading-snug text-foreground/55 sm:flex-none sm:text-center">
        {label}
      </span>
      <AuthCommunityHelpTip variant={variant} />
    </div>
  );
}
