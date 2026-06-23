import { redirect } from "next/navigation";
import { CosplayThemeScope } from "@/components/cosplay/CosplayThemeScope";
import { COSPLAY_OWNER_SLUG } from "@/lib/cosplay/constants";
import { getCosplayAccessState } from "@/lib/cosplay/serverAccess";

type GerenciadorLayoutProps = {
  children: React.ReactNode;
};

export default async function GerenciadorLayout({ children }: GerenciadorLayoutProps) {
  const { canAccess } = await getCosplayAccessState();

  if (!canAccess) {
    redirect(`/cosplayer/${COSPLAY_OWNER_SLUG}`);
  }

  return (
    <CosplayThemeScope>
      <section className="section-shell min-h-screen pb-10 pt-16 max-sm:pb-8 max-sm:pt-16 sm:pb-16 sm:pt-28 md:pt-32">
        <div className="mx-auto w-full max-w-5xl px-3 max-sm:px-2.5 sm:px-5 md:px-6">{children}</div>
      </section>
    </CosplayThemeScope>
  );
}
