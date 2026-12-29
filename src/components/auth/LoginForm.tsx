"use client";

import type { FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { useDemoLogin } from "@/hooks/demo-login/useDemoLogin";
import { useLogin } from "@/hooks/login/useLogin";
import { DemoLoginButtons } from "./DemoLoginButtons";
import { PasswordField } from "./PasswordField";

type LoginFormProps = { next: string | null; notice: string | null };

export function LoginForm({ next, notice }: LoginFormProps) {
  const login = useLogin(next);
  const demoLogin = useDemoLogin(next);

  // Stays locked after success, until the next page has loaded.
  const loginBusy = login.isPending || login.isSuccess;
  const demoBusy = demoLogin.isPending || demoLogin.isSuccess;
  const message = login.error?.message ?? demoLogin.error?.message;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    demoLogin.reset();
    login.mutate({ email: String(form.get("email")), password: String(form.get("password")) });
  }

  return (
    // "post" keeps the password out of the address bar if someone submits before the page is ready.
    <form method="post" onSubmit={submit} className="m-auto flex w-full max-w-[400px] flex-col gap-5">
      <PageHeader title="Welcome back" description="Sign in with your work email." />
      {message ? <Alert tone="bad">{message}</Alert> : notice && <Alert tone="warn">{notice}</Alert>}
      <TextField
        id="email"
        name="email"
        label="Work email"
        type="email"
        placeholder="you@koyatalent.com"
        autoComplete="email"
      />
      <PasswordField id="password" label="Password" placeholder="Your password" autoComplete="current-password" />
      <Button type="submit" size="large" trailingIcon="arrowRight" busy={loginBusy} busyLabel="Signing in…" disabled={demoBusy}>
        Sign in
      </Button>
      <div className="flex items-center gap-3 text-[13px] text-muted">
        <span className="h-px flex-1 bg-line" />
        <span>Or try the demo</span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <DemoLoginButtons
        busyRole={demoBusy ? (demoLogin.variables ?? null) : null}
        disabled={loginBusy || demoBusy}
        onChoose={(role) => {
          login.reset();
          demoLogin.mutate(role);
        }}
      />
    </form>
  );
}
