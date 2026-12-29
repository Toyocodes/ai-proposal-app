import type { ReactNode } from "react";

type CardProps = { title?: string; description?: string; className?: string; children?: ReactNode };

export function Card({ title, description, className = "", children }: CardProps) {
  return (
    <section
      className={`box-border flex flex-col gap-4 rounded-[20px] border border-line bg-surface p-6 ${className}`}
    >
      {title && (
        <div className="flex flex-col gap-1">
          <h2 className="font-heading text-xl font-bold tracking-[-0.01em]">{title}</h2>
          {description && <p className="text-sm text-muted">{description}</p>}
        </div>
      )}
      {children}
    </section>
  );
}
