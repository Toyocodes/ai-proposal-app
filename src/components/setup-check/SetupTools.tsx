"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/Field";
import { useDownloadTestPdf } from "@/hooks/setup-check/useDownloadTestPdf";
import { useSendTestEmail } from "@/hooks/setup-check/useSendTestEmail";
import { useSetupStatus } from "@/hooks/setup-check/useSetupStatus";
import { SettingsList } from "./SettingsList";

/** Temporary (Phase 1): checks settings, Gmail and PDF creation wherever the app is running. */
export function SetupTools() {
  const [setupKey, setSetupKey] = useState("");
  const status = useSetupStatus();
  const email = useSendTestEmail();
  const pdf = useDownloadTestPdf();
  const noKey = setupKey.trim() === "";

  return (
    <Card title="Test the setup" description="Enter your SETUP_CHECK_KEY, then try each button.">
      <TextField
        id="setup-key"
        type="password"
        autoComplete="off"
        label="Setup key"
        value={setupKey}
        onChange={(event) => setSetupKey(event.target.value)}
      />
      <div className="flex flex-wrap gap-3">
        <Button disabled={noKey} busy={status.isPending} onClick={() => status.mutate(setupKey)}>
          Check settings
        </Button>
        <Button
          variant="outline"
          icon="send"
          disabled={noKey}
          busy={email.isPending}
          busyLabel="Sending…"
          onClick={() => email.mutate(setupKey)}
        >
          Send test email
        </Button>
        <Button
          variant="outline"
          icon="download"
          disabled={noKey}
          busy={pdf.isPending}
          busyLabel="Creating…"
          onClick={() => pdf.mutate(setupKey)}
        >
          Download test PDF
        </Button>
      </div>

      {status.error && <Alert tone="bad">{status.error.message}</Alert>}
      {status.data && <SettingsList settings={status.data.settings} />}
      {email.error && <Alert tone="bad">{email.error.message}</Alert>}
      {email.isSuccess && <Alert tone="ok">Gmail accepted the test email. Check the inbox.</Alert>}
      {pdf.error && <Alert tone="bad">{pdf.error.message}</Alert>}
      {pdf.isSuccess && <Alert tone="ok">PDF created. Open the download to check it.</Alert>}
    </Card>
  );
}
