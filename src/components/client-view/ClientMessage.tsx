import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";

/** A full page with one message, for clients. */
export function ClientMessage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-hero px-[clamp(20px,4vw,56px)] py-6 text-bright-ink">
        <Logo name="Koya Talent" tone="bright" />
      </header>
      <main className="m-auto flex w-full max-w-lg flex-col gap-3 px-5 py-12">
        <h1 className="font-heading text-4xl leading-[1.1] font-bold tracking-[-0.025em]">{title}</h1>
        <div className="text-base leading-normal text-muted">{children}</div>
      </main>
    </div>
  );
}
