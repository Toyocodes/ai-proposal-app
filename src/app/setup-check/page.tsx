import type { Metadata } from "next";
import { ComponentSamples } from "@/components/setup-check/ComponentSamples";
import { SetupTools } from "@/components/setup-check/SetupTools";
import { Logo } from "@/components/ui/Logo";
import { PageHeader } from "@/components/ui/PageHeader";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export const metadata: Metadata = {
  title: "Setup check | Koya Proposals",
  robots: { index: false, follow: false },
};

/** Temporary (Phase 1). Deleted once login and the real screens exist. */
export default function SetupCheckPage() {
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 bg-rail px-6 py-4 text-white">
        <Logo />
        <ThemeToggle placement="rail" />
      </header>
      <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
        <PageHeader title="Setup check" description="A temporary page to prove the foundations work." />
        <SetupTools />
        <ComponentSamples />
      </main>
    </>
  );
}
