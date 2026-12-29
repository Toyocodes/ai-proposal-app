"use client";

import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TwoColumns } from "@/components/ui/TwoColumns";
import { useIntakeForm } from "@/hooks/intake-form/useIntakeForm";
import { ClientFields } from "./ClientFields";
import { DraftChecklist } from "./DraftChecklist";
import { NeedsFields } from "./NeedsFields";
import { NotesField } from "./NotesField";
import { TermsFields } from "./TermsFields";

export function IntakeForm({ salespersonName }: { salespersonName: string }) {
  const { details, field, submit, hasErrors, saveError, stage } = useIntakeForm();
  const busy = stage !== "editing";

  const side = (
    <Card title="Draft checklist">
      <DraftChecklist details={details} />
      {saveError && <Alert tone="bad">{saveError}</Alert>}
      {hasErrors && <Alert tone="bad">Check the fields marked in red.</Alert>}
      <Button
        type="submit"
        size="large"
        trailingIcon="arrowRight"
        busy={busy}
        busyLabel={stage === "writing" ? "Claude is writing…" : "Saving…"}
      >
        Generate proposal
      </Button>
      <p role="status" className="text-sm leading-normal text-muted">
        {stage === "writing"
          ? "Your details are saved. The draft usually takes under a minute."
          : "You can generate now. Claude marks blank details as missing and never guesses them."}
      </p>
    </Card>
  );

  return (
    <form method="post" noValidate onSubmit={submit}>
      <TwoColumns side={side}>
        {/* Locked while saving, so nothing typed afterwards can be lost. */}
        <fieldset disabled={busy} className="flex min-w-0 flex-col gap-5">
          <ClientFields field={field} salespersonName={salespersonName} />
          <NeedsFields field={field} />
          <TermsFields field={field} />
          <NotesField field={field} />
        </fieldset>
      </TwoColumns>
    </form>
  );
}
