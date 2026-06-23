type AdminPageHeaderProps = {
  title: string;
  description: string;
};

export function AdminPageHeader({ title, description }: AdminPageHeaderProps) {
  return (
    <div className="mb-5 sm:mb-6">
      <h1 className="font-display text-xl font-black uppercase tracking-[0.12em] text-white sm:text-2xl">{title}</h1>
      <p className="mt-2 hidden text-sm text-white/40 sm:block">{description}</p>
    </div>
  );
}
