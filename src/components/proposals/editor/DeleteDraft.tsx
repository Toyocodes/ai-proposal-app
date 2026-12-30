"use client";

import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { useDeleteDraft } from "@/hooks/proposals/useDeleteDraft";
import type { Proposal } from "@/types/proposal";

/** Only for drafts no manager has ever seen. The server checks this too. */
export function DeleteDraft({ proposal }: { proposal: Proposal }) {
  const remove = useDeleteDraft(proposal.id);
  if (!proposal.canDelete) return null;
  return (
    <div className="flex flex-col gap-3">
      <ConfirmButton
        label="Delete draft"
        question={`Delete the draft for ${proposal.details.company_name}? You can't get it back.`}
        confirmLabel="Yes, delete it"
        busyLabel="Deleting…"
        busy={remove.isPending || remove.isSuccess}
        tone="danger"
        onConfirm={() => remove.mutate()}
      />
      <ErrorNotice error={remove.error} />
    </div>
  );
}
