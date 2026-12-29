import type { Metadata } from "next";
import { NotFoundMessage } from "@/components/layout/NotFoundMessage";
import { Logo } from "@/components/ui/Logo";

export const metadata: Metadata = { title: "Page not found | Koya Proposals" };

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-hero px-[clamp(20px,4vw,56px)] py-6 text-bright-ink">
        <Logo tone="bright" />
      </header>
      <main className="flex flex-1">
        <NotFoundMessage />
      </main>
    </div>
  );
}
