import type { Metadata } from "next";
import Link from "next/link";
import { AuthPage } from "@/components/auth/AuthPage";
import { SetPasswordForm } from "@/components/auth/SetPasswordForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { buttonStyles } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Set your password | Koya Proposals",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function SetPasswordPage({ searchParams }: PageProps<"/set-password">) {
  const { token } = await searchParams;
  return (
    <AuthPage>
      {typeof token === "string" && token ? (
        <SetPasswordForm token={token} />
      ) : (
        <div className="m-auto flex w-full max-w-[400px] flex-col gap-5">
          <PageHeader
            title="This link is incomplete"
            description="Open it again from your email, or copy the whole address. If it still doesn't work, ask an admin for a new link."
          />
          <Link href="/login" className={buttonStyles({ size: "large" })}>
            Go to log in
          </Link>
        </div>
      )}
    </AuthPage>
  );
}
