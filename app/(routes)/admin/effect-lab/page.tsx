import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { EffectLabPanel } from "@/components/effect-lab/EffectLabPanel";

export const dynamic = "force-dynamic";

export default function AdminEffectLabPage() {
  return (
    <div className="effect-lab-page max-w-[1500px]">
      <AdminPageHeader
        title="Effect Lab"
        description="Laboratório visual para molduras e efeitos decorativos."
      />
      <EffectLabPanel />
    </div>
  );
}
