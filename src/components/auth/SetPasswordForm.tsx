"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { useSetPassword } from "@/hooks/auth/useSetPassword";
import { PasswordField } from "./PasswordField";

/** The link is only used up by pressing Save, because some email scanners open every link. */
export function SetPasswordForm({ token }: { token: string }) {
  const save = useSetPassword(token);
  const [mismatch, setMismatch] = useState(false);
  // Stays locked after success, until the next page has loaded.
  const isBusy = save.isPending || save.isSuccess;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("new-password"));
    const isSame = password === form.get("repeat-password");
    setMismatch(!isSame);
    save.reset();
    if (isSame) save.mutate(password);
  }

  return (
    // "post" keeps the password out of the address bar if someone submits before the page is ready.
    <form method="post" onSubmit={submit} className="m-auto flex w-full max-w-[400px] flex-col gap-5">
      <PageHeader title="Set your password" description="Choose a password for Koya Proposals. Use at least 10 characters." />
      {mismatch && <Alert tone="bad">The two passwords are different. Type them again.</Alert>}
      {save.error && <Alert tone="bad">{save.error.message}</Alert>}
      <PasswordField id="new-password" label="New password" autoComplete="new-password" />
      <PasswordField id="repeat-password" label="Type it again" autoComplete="new-password" />
      <Button type="submit" size="large" trailingIcon="arrowRight" busy={isBusy} busyLabel="Saving…">
        Save and log in
      </Button>
    </form>
  );
}
