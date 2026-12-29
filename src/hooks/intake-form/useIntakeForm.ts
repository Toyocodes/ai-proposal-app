"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useCreateProposal } from "@/hooks/create-proposal/useCreateProposal";
import { useGenerateProposal } from "@/hooks/generate-proposal/useGenerateProposal";
import { findGaps, type Gap } from "@/lib/proposals/findGaps";
import { intakeSchema } from "@/lib/proposals/intakeSchema";
import type { ProposalDetails } from "@/types/proposal";

const EMPTY: ProposalDetails = {
  client_name: "",
  client_email: "",
  company_name: "",
  date_of_call: "",
  client_needs_summary: "",
  project_scope: "",
  goals_and_objectives: "",
  recommended_services: "",
  proposed_timeline: "",
  estimated_pricing: "",
  supporting_material: "",
};

export type FieldName = keyof ProposalDetails;

/** Holds the answers, checks them, saves them, then asks Claude for the draft. */
export function useIntakeForm() {
  const router = useRouter();
  const [details, setDetails] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [gaps, setGaps] = useState<Gap[]>([]);
  const create = useCreateProposal();
  const generate = useGenerateProposal();

  /** Everything a field component needs, by name. */
  const field = (name: FieldName) => ({
    id: name,
    name,
    value: details[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) => {
      setDetails((current) => ({ ...current, [name]: event.target.value }));
      setErrors((current) => ({ ...current, [name]: undefined }));
      setGaps([]);
    },
  });

  /** Nothing is sent to Claude until the person has seen what is blank and said to go ahead. */
  function send(acceptGaps: boolean) {
    const checked = intakeSchema.safeParse(details);
    if (!checked.success) {
      const found: typeof errors = {};
      for (const issue of checked.error.issues) found[issue.path[0] as FieldName] ??= issue.message;
      setErrors(found);
      document.getElementById(String(checked.error.issues[0].path[0]))?.focus();
      return;
    }
    const missing = findGaps(checked.data);
    if (missing.length > 0 && !acceptGaps) return setGaps(missing);
    setGaps([]);
    create.mutate(checked.data, {
      // Saved from here on. If Claude fails, the proposal page explains it and offers Try again.
      onSuccess: ({ id }) => generate.mutate(id, { onSettled: () => router.push(`/proposals/${id}`) }),
    });
  }

  return {
    details,
    field,
    submit: (event: FormEvent) => {
      event.preventDefault();
      send(false);
    },
    gaps,
    fillGaps: () => {
      document.getElementById(gaps[0].field)?.focus();
      setGaps([]);
    },
    generateAnyway: () => send(true),
    hasErrors: Object.values(errors).some(Boolean),
    saveError: create.error,
    stage: create.isSuccess ? ("writing" as const) : create.isPending ? ("saving" as const) : ("editing" as const),
  };
}

export type IntakeForm = ReturnType<typeof useIntakeForm>;
