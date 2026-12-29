"use client";

import { useState } from "react";
import { useUnsavedWarning } from "@/hooks/unsaved-warning/useUnsavedWarning";
import { useUpdateDetails } from "@/hooks/update-details/useUpdateDetails";
import type { Proposal, ProposalDetails } from "@/types/proposal";

type Field = keyof ProposalDetails;

/**
 * What is typed in the "details to fill in" panel. The draft shows it straight away, and it is
 * saved when the person leaves the box or presses Enter.
 */
export function useGapFields(proposal: Proposal) {
  const [typed, setTyped] = useState<Partial<ProposalDetails>>({});
  const update = useUpdateDetails(proposal.id);

  const unsaved = Object.fromEntries(
    Object.entries(typed)
      .map(([field, value]) => [field, value.trim()])
      .filter(([field, value]) => value !== proposal.details[field as Field]),
  ) as Partial<ProposalDetails>;
  const hasUnsaved = Object.keys(unsaved).length > 0;
  useUnsavedWarning(hasUnsaved);

  function save() {
    if (!hasUnsaved) return;
    const sent = typed;
    update.mutate(unsaved, {
      // Keep anything typed while this was being saved.
      onSuccess: () =>
        setTyped((now) => Object.fromEntries(Object.entries(now).filter(([f, value]) => value !== sent[f as Field]))),
    });
  }

  return {
    /** The saved details with what is being typed on top. */
    details: { ...proposal.details, ...typed },
    type: (field: Field, value: string) => setTyped((now) => ({ ...now, [field]: value })),
    save,
    error: update.error,
    state: update.isPending ? ("saving" as const) : hasUnsaved ? ("unsaved" as const) : update.isSuccess ? ("saved" as const) : ("idle" as const),
  };
}

export type GapFields = ReturnType<typeof useGapFields>;
