"use client";

import { Button } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { TechnicalDetails } from "@/components/ui/TechnicalDetails";
import { useReopenProposal } from "@/hooks/proposals/useReopenProposal";
import { useResendNotice } from "@/hooks/approvals/useResendNotice";
import { firstName } from "@/lib/format/names";
import { describeNotices } from "@/lib/notices/describeNotices";
import type { Proposal } from "@/types/proposal";

/** After submitting: who has it, whether they were told, and how to take it back. */
export function WaitingPanel({ proposal }: { proposal: Proposal }) {
  const resend = useResendNotice(proposal.id);
  const reopen = useReopenProposal(proposal.id);
  const notices = proposal.review?.managerNotices ?? [];
  const { allTold, sentence, detail } = describeNotices(notices, "manager");
  const noManager = proposal.problem?.code === "no_manager";
  const someoneTold = notices.some(({ state }) => state === "sent");
  const who = notices.length === 1 ? firstName(notices[0].name) : "a manager";

  return (
    <section
      role="status"
      className={`flex flex-col gap-3.5 rounded-[20px] p-6 ${allTold ? "bg-info-bg text-info" : "bg-bad-bg text-bad"}`}
    >
      <h2 className="font-heading text-2xl leading-[1.1] font-bold tracking-[-0.015em]">
        {allTold ? `With ${who} for approval` : someoneTold ? "Some managers weren't notified" : "Manager wasn't notified"}
      </h2>
      <p className="text-[15px] leading-normal">
        {noManager ? proposal.problem?.message : sentence}{" "}
        {allTold
          ? "You can send it to the client once it's approved."
          : "The proposal is submitted and is on the Approvals page. Email again, or tell them yourself."}
      </p>
      {!allTold && (
        <Button variant="danger" icon="refresh" busy={resend.isPending} busyLabel="Emailing…" onClick={() => resend.mutate()}>
          Email again
        </Button>
      )}
      {!allTold && detail && <TechnicalDetails>{detail}</TechnicalDetails>}
      <ErrorNotice error={resend.error ?? reopen.error} />
      <ConfirmButton
        label="Edit proposal"
        icon="pencil"
        question="Editing takes this back from the manager. You'll need to submit it again afterwards."
        confirmLabel="Take it back and edit"
        busyLabel="Opening…"
        busy={reopen.isPending}
        onConfirm={() => reopen.mutate()}
      />
    </section>
  );
}
