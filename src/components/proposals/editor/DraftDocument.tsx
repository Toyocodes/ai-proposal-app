import { StatusPill } from "@/components/ui/StatusPill";
import { useIsClaudeBusy } from "@/hooks/proposals/useIsClaudeBusy";
import { useSectionModes } from "@/hooks/sections/useSectionModes";
import { countIssues } from "@/lib/proposals/countIssues";
import { isEditable, STATUS_DISPLAY } from "@/lib/proposals/statusDisplay";
import type { Proposal, ProposalDetails } from "@/types/proposal";
import { ClientDetails } from "./ClientDetails";
import { SectionCard } from "./SectionCard";

type DraftDocumentProps = {
  proposal: Proposal;
  /** The saved details with whatever is being typed in the panel on top. */
  details: ProposalDetails;
};

export function DraftDocument({ proposal, details }: DraftDocumentProps) {
  const locked = useIsClaudeBusy(proposal.id) || proposal.isWriting;
  const editable = isEditable(proposal.status);
  const { modeOf, setMode, openBox } = useSectionModes();

  return (
    <article className="overflow-hidden rounded-[20px] border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-7 py-[18px] max-[480px]:px-5">
        <span className="text-[15px] font-semibold">{editable ? "Draft written by Claude from your notes" : "Your proposal"}</span>
        <DraftPill proposal={proposal} details={details} editable={editable} />
      </div>
      <ClientDetails proposal={proposal} editable={editable} locked={locked} />
      {proposal.sections.map((section) => (
        <SectionCard
          key={section.key}
          proposalId={proposal.id}
          section={section}
          notes={proposal.claudeNotes.filter((note) => note.section === section.key)}
          mode={modeOf(section.key)}
          onMode={(mode) => setMode(section.key, mode)}
          onOpenBox={openBox}
          details={details}
          editable={editable}
          locked={locked}
        />
      ))}
    </article>
  );
}

function DraftPill({ proposal, details, editable }: DraftDocumentProps & { editable: boolean }) {
  if (!editable) {
    const { tone, label } = STATUS_DISPLAY[proposal.status];
    return <StatusPill tone={tone}>{label}</StatusPill>;
  }
  const { gaps, checks } = countIssues(details, proposal.sections);
  return gaps + checks > 0 ? (
    <StatusPill tone="warn" icon="pencil">Draft</StatusPill>
  ) : (
    <StatusPill tone="ok" icon="check">Ready to submit</StatusPill>
  );
}
