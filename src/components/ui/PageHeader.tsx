type PageHeaderProps = { title: string; description?: string };

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <h1 className="font-heading text-4xl leading-[1.1] font-bold tracking-[-0.025em]">{title}</h1>
      {description && <p className="text-base leading-normal text-muted">{description}</p>}
    </div>
  );
}
