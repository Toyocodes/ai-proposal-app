"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { SECTION_TITLES } from "@/lib/proposals/sectionTitles";
import type { ProposalDetails, ProposalSection } from "@/types/proposal";
import { ProposalBody } from "../shared/ProposalBody";
import { FactChecks } from "./FactChecks";
import { RegenerateBox } from "./RegenerateBox";
import { SectionEditor } from "./SectionEditor";

type SectionCardProps = {
  proposalId: string;
  section: ProposalSection;
  details: ProposalDetails;
  /** False once the proposal has left the salesperson's hands. */
  editable: boolean;
  /** True while Claude is writing. */
  locked: boolean;
};

export function SectionCard({ proposalId, section, details, editable, locked }: SectionCardProps) {
  const [mode, setMode] = useState<"read" | "edit" | "regenerate">("read");
  const close = () => setMode("read");
  const title = SECTION_TITLES[section.key];

  return (
    <section aria-labelledby={section.key} className="flex flex-col gap-3 border-t border-line px-7 py-[22px] max-[480px]:px-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={section.key} className="font-heading text-xl font-bold tracking-[-0.01em]">
          {title}
        </h2>
        {editable && mode === "read" && (
          <div className="flex gap-1.5">
            <Button variant="subtle" size="small" icon="pencil" aria-label={`Edit ${title}`} disabled={locked} onClick={() => setMode("edit")}>
              Edit
            </Button>
            <Button variant="subtle" size="small" icon="refresh" aria-label={`Regenerate ${title}`} disabled={locked} onClick={() => setMode("regenerate")}>
              Regenerate
            </Button>
          </div>
        )}
      </div>
      {mode === "regenerate" && (
        <RegenerateBox proposalId={proposalId} sectionKey={section.key} locked={locked} onClose={close} />
      )}
      {mode === "edit" ? (
        <SectionEditor proposalId={proposalId} section={section} details={details} locked={locked} onClose={close} />
      ) : (
        <ProposalBody body={section.body} details={details} />
      )}
      <FactChecks proposalId={proposalId} section={section} locked={locked || !editable} />
    </section>
  );
}
