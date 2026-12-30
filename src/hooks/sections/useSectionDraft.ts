"use client";

import { useMemo, useState } from "react";
import { useEditSection } from "@/hooks/sections/useEditSection";
import { useUnsavedWarning } from "@/hooks/shared/useUnsavedWarning";
import { missingTokens, PLACEHOLDERS, type Placeholder } from "@/lib/proposals/placeholders";
import { findOffer, takeOut } from "@/lib/proposals/sentence";
import type { ProposalDetails, ProposalSection } from "@/types/proposal";

type Options = { proposalId: string; section: ProposalSection; details: ProposalDetails; onSaved: () => void };

/**
 * One section while it is being edited: its sentence, and a box for each detail the sentence shows,
 * such as the price. Both are saved together, and a detail has only one value in the whole app.
 */
export function useSectionDraft({ proposalId, section, details, onSaved }: Options) {
  const [original] = useState(section.body);
  const [text, setText] = useState(section.body);
  const [filled, setFilled] = useState<Partial<ProposalDetails>>({});
  const [declined, setDeclined] = useState<string[]>([]);
  const [mustAnswer, setMustAnswer] = useState(false);
  const edit = useEditSection(proposalId, section.key);

  const offer = findOffer(section.key, text, original, declined);
  const hasNewDetail = Object.entries(filled).some(([field, value]) => value.trim() !== details[field as Placeholder["field"]]);
  useUnsavedWarning(text !== original || hasNewDetail);

  const fillBox = (field: Placeholder["field"], value: string) => setFilled((now) => ({ ...now, [field]: value }));
  const shown = useMemo(() => ({ ...details, ...filled }), [details, filled]);

  return {
    text,
    setText,
    boxes: PLACEHOLDERS.filter(({ token }) => original.includes(token)),
    fillBox,
    /** The saved details with what is in the boxes on top. */
    details: shown,
    /** Every detail this section must keep, however the text is changed. */
    lockedChips: missingTokens(section.key, "", details).filter(({ token }) => original.includes(token)),
    offer,
    mustAnswer: mustAnswer && offer !== null,
    acceptOffer: () => {
      if (!offer) return;
      fillBox(offer.field, offer.value);
      setText(takeOut(text, offer.value, offer.token, original));
    },
    declineOffer: () => offer && setDeclined((now) => [...now, offer.value]),
    changedElsewhere: section.body !== original && !edit.isPending,
    save: () => {
      if (offer) return setMustAnswer(true);
      edit.mutate({ body: text, details: filled }, { onSuccess: onSaved });
    },
    isSaving: edit.isPending,
    error: edit.error,
  };
}
