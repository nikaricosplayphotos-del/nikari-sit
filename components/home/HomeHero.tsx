"use client";

import { HomeHeroAurora } from "@/components/home/heroes/HomeHeroAurora";
import type { FloatingCardLayout } from "@/lib/home/floatingCards";
import type { Photo } from "@/lib/types";

type HomeHeroProps = {
  floatingPhotos: Photo[];
  floatingCardLayouts: FloatingCardLayout[];
};

export function HomeHero({ floatingPhotos, floatingCardLayouts }: HomeHeroProps) {
  return <HomeHeroAurora floatingPhotos={floatingPhotos} floatingCardLayouts={floatingCardLayouts} />;
}
