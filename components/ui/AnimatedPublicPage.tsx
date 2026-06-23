"use client";

import type { ReactNode } from "react";
import { PageBackLink } from "@/components/ui/PageBackLink";
import { FadeInUp } from "@/components/ui/PageMotion";
import { SectionHeading } from "@/components/ui/SectionHeading";

type AnimatedPublicPageHeaderProps = {
  backHref?: string;
  backLabel?: string;
  eyebrow: string;
  title: string;
  description?: string;
};

export function AnimatedPublicPageHeader({ backHref, backLabel, eyebrow, title, description }: AnimatedPublicPageHeaderProps) {
  const showBackLink = Boolean(backHref && backLabel);

  return (
    <div className="flex flex-col items-center">
      {showBackLink ? (
        <FadeInUp>
          <PageBackLink href={backHref!} label={backLabel!} />
        </FadeInUp>
      ) : null}
      <FadeInUp delay={showBackLink ? 0.1 : 0} className="w-full">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} />
      </FadeInUp>
    </div>
  );
}

export function AnimatedPublicPageContent({
  children,
  className = "mt-12",
  delay = 0.22
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <FadeInUp delay={delay} className={className}>
      {children}
    </FadeInUp>
  );
}
