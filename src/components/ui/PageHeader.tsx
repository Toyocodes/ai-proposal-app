type PageHeaderProps = {
  title: string;
  description?: string;
  /** A second, standing line under the description. */
  note?: string;
};

export function PageHeader({ title, description, note }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <h1 className="font-heading text-4xl leading-[1.1] font-bold tracking-[-0.025em]">{title}</h1>
      {description && <p className="text-2xl font-heading leading-normal text-muted">{description}</p>}
      {note && <p className="text-base leading-normal text-muted">{note}</p>}
    </div>
  );
}
