"use client";

import { Button } from "@/components/ui/Button";
import type { SectionMode } from "@/hooks/sections/useSectionModes";
import { SECTION_TITLES } from "@/lib/proposals/sectionTitles";
import { isBoxSection, type BoxSection } from "@/lib/proposals/sentence";
import type { ClaudeNote, ProposalDetails, ProposalSection } from "@/types/proposal";
import { ProposalBody } from "../shared/ProposalBody";
import { SectionNotes } from "./SectionNotes";
import { FactChecks } from "./FactChecks";
import { RegenerateBox } from "./RegenerateBox";
import { SectionEditor } from "./SectionEditor";

type SectionCardProps = {
  proposalId: string;
  section: ProposalSection;
  /** What Claude wants the salesperson to know about this section. */
  notes: ClaudeNote[];
  details: ProposalDetails;
  /** False once the proposal has left the salesperson's hands. */
  editable: boolean;
  /** True while Claude is writing. */
  locked: boolean;
  mode: SectionMode;
  onMode: (mode: SectionMode) => void;
  /** Opens Pricing or Timeline at its box. */
  onOpenBox: (box: BoxSection) => void;
};

export function SectionCard({ proposalId, section, notes, details, editable, locked, mode, onMode, onOpenBox }: SectionCardProps) {
  const close = () => onMode("read");
  const title = SECTION_TITLES[section.key];

  return (
    <section aria-labelledby={section.key} className="flex flex-col gap-3 border-t border-line px-7 py-[22px] max-[480px]:px-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={section.key} className="font-heading text-xl font-bold tracking-[-0.01em]">
          {title}
        </h2>
        {editable && mode === "read" && (
          <div className="flex gap-1.5">
            <Button variant="subtle" size="small" icon="pencil" aria-label={`Edit ${title}`} disabled={locked} onClick={() => onMode("edit")}>
              Edit
            </Button>
            {/* Claude can't change the price or timeline, so those two are only edited by hand. */}
            {!isBoxSection(section.key) && (
              <Button variant="subtle" size="small" icon="refresh" aria-label={`Regenerate ${title}`} disabled={locked} onClick={() => onMode("regenerate")}>
                Regenerate
              </Button>
            )}
          </div>
        )}
      </div>
      {mode === "regenerate" && (
        <RegenerateBox proposalId={proposalId} sectionKey={section.key} locked={locked} onClose={close} onOpenBox={onOpenBox} />
      )}
      {mode === "edit" ? (
        <SectionEditor proposalId={proposalId} section={section} details={details} locked={locked} onClose={close} />
      ) : (
        <ProposalBody body={section.body} details={details} />
      )}
      {editable && <SectionNotes notes={notes} />}
      <FactChecks proposalId={proposalId} section={section} locked={locked || !editable} />
    </section>
  );
}
