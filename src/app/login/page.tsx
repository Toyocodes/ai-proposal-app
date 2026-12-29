import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { LoginHero } from "@/components/auth/LoginHero";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { DEACTIVATED_MESSAGE } from "@/lib/auth/messages";
import { HOME_FOR_ROLE } from "@/lib/auth/roles";
import { safeNextPath } from "@/lib/auth/safeNextPath";

export const metadata: Metadata = { title: "Log in | Koya Proposals" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  const nextPath = safeNextPath(typeof next === "string" ? next : null);

  const user = await getCurrentUser();
  if (user?.isActive) redirect(nextPath ?? HOME_FOR_ROLE[user.role]);

  return (
    <div className="flex min-h-screen flex-wrap bg-surface">
      <LoginHero />
      <main className="box-border flex min-w-0 flex-[1_1_460px] flex-col gap-8 px-[clamp(20px,4vw,56px)] pt-8 pb-10">
        <div className="self-end">
          <ThemeToggle />
        </div>
        <LoginForm next={nextPath} notice={user ? DEACTIVATED_MESSAGE : null} />
      </main>
    </div>
  );
}
