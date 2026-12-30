import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthPage } from "@/components/auth/AuthPage";
import { LoginForm } from "@/components/auth/LoginForm";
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
    <AuthPage>
      <LoginForm next={nextPath} notice={user ? DEACTIVATED_MESSAGE : null} />
    </AuthPage>
  );
}
