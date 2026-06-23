import { notFound, redirect } from "next/navigation";
import { CosplayThemeScope } from "@/components/cosplay/CosplayThemeScope";
import { assertCosplayRouteSlug } from "@/lib/cosplay/access";
import { getCosplayAccessState } from "@/lib/cosplay/serverAccess";

type CosplayLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
};

export default async function CosplayLayout({ children, params }: CosplayLayoutProps) {
  const { slug } = await params;

  if (!assertCosplayRouteSlug(slug)) {
    notFound();
  }

  const { canAccess } = await getCosplayAccessState();

  if (!canAccess) {
    redirect(`/cosplayer/${slug}`);
  }

  return (
    <CosplayThemeScope>
      <section className="section-shell min-h-screen pb-10 pt-16 max-sm:pb-8 max-sm:pt-16 sm:pb-16 sm:pt-28 md:pt-32">
        <div className="mx-auto w-full max-w-5xl px-3 max-sm:px-2.5 sm:px-5 md:px-6">{children}</div>
      </section>
    </CosplayThemeScope>
  );
}
