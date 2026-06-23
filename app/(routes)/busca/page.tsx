import { Suspense } from "react";
import { SearchExperience } from "@/components/gallery/SearchExperience";
import { AnimatedPublicPageContent, AnimatedPublicPageHeader } from "@/components/ui/AnimatedPublicPage";
import { SkeletonGrid } from "@/components/ui/SkeletonGrid";

export default function BuscaPage() {
  return (
    <section className="section-shell min-h-screen pb-16 pt-28 sm:pt-32 md:pb-20">
      <AnimatedPublicPageHeader
        eyebrow="Busca"
        title="Encontre sua foto"
        description="Pesquise por tags ou pelo nome do cosplayer."
      />

      <AnimatedPublicPageContent className="mt-8 sm:mt-12">
        <Suspense
          fallback={
            <div className="mt-10">
              <SkeletonGrid />
            </div>
          }
        >
          <SearchExperience />
        </Suspense>
      </AnimatedPublicPageContent>
    </section>
  );
}
