import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LoginHero } from "./LoginHero";

/** The frame shared by the pages people see before they are logged in. */
export function AuthPage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-wrap bg-surface">
      <LoginHero />
      <main className="box-border flex min-w-0 flex-[1_1_460px] flex-col gap-8 px-[clamp(20px,4vw,56px)] pt-8 pb-10">
        <div className="self-end">
          <ThemeToggle />
        </div>
        {children}
      </main>
    </div>
  );
}
