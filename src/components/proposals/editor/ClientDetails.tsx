"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { TextField } from "@/components/ui/Field";
import { useUpdateDetails } from "@/hooks/proposals/useUpdateDetails";
import { formatDay, formatLagosDay } from "@/lib/format/dates";
import type { Proposal } from "@/types/proposal";
import { FieldGrid } from "../form/FieldGrid";

const FIELDS = [
  { name: "client_name", label: "Client name", type: "text" },
  { name: "client_email", label: "Client email", type: "email" },
  { name: "company_name", label: "Company", type: "text" },
  { name: "date_of_call", label: "Date of call", type: "date" },
] as const;

/** Who it's for and the two dates, with a way to correct a wrong name or email. */
export function ClientDetails({ proposal, editable, locked }: { proposal: Proposal; editable: boolean; locked: boolean }) {
  const [editing, setEditing] = useState(false);
  const update = useUpdateDetails(proposal.id);
  const { details, salespersonName, review } = proposal;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const changes = Object.fromEntries(FIELDS.map(({ name }) => [name, String(form.get(name))]));
    update.mutate(changes, { onSuccess: () => setEditing(false) });
  }

  if (editing) {
    return (
      <form method="post" noValidate onSubmit={submit} className="flex flex-col gap-4 border-t border-line px-7 py-5 max-[480px]:px-5">
        <fieldset disabled={update.isPending} className="min-w-0">
          <FieldGrid>
            {FIELDS.map(({ name, label, type }) => (
              <TextField key={name} id={`client-${name}`} name={name} label={label} type={type} defaultValue={details[name]} required />
            ))}
          </FieldGrid>
        </fieldset>
        <ErrorNotice error={update.error} />
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" size="small" disabled={locked} busy={update.isPending} busyLabel="Saving…">
            Save
          </Button>
          <Button variant="subtle" size="small" disabled={update.isPending} onClick={() => setEditing(false)}>
            Cancel
          </Button>
          <span className="text-[13px] text-muted">Any section that still uses the old name is marked “Check this”.</span>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-7 py-4 max-[480px]:px-5">
      <dl className="flex min-w-0 flex-[1_1_300px] flex-wrap gap-x-8 gap-y-2 text-sm">
        <Fact label="Client email">{details.client_email}</Fact>
        <Fact label="Prepared by">{salespersonName}</Fact>
        <Fact label="Date of call">{formatDay(details.date_of_call)}</Fact>
        <Fact label="Prepared">{review?.decision === "approved" && review.decidedAt ? formatLagosDay(review.decidedAt) : "Set when approved"}</Fact>
      </dl>
      {editable && (
        <Button
          variant="subtle"
          size="small"
          icon="pencil"
          disabled={locked}
          onClick={() => {
            update.reset();
            setEditing(true);
          }}
        >
          Client details
        </Button>
      )}
    </div>
  );
}

function Fact({ label, children }: { label: string; children: string }) {
  return (
    <div className="flex min-w-0 gap-1.5">
      <dt className="flex-none text-muted">{label}:</dt>
      <dd className="min-w-0 font-semibold wrap-anywhere">{children}</dd>
    </div>
  );
}
