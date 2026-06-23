import { SkeletonGrid } from "@/components/ui/SkeletonGrid";

export default function Loading() {
  return (
    <section className="section-shell min-h-screen py-32">
      <div className="mx-auto h-5 w-40 rounded-full skeleton" />
      <div className="mx-auto mt-6 h-14 max-w-2xl rounded-full skeleton" />
      <div className="mx-auto mt-5 h-6 max-w-xl rounded-full skeleton" />
      <div className="mt-12">
        <SkeletonGrid />
      </div>
    </section>
  );
}
