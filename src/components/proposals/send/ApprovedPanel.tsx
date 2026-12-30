"use client";

import { Button } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { DownloadPdfButton } from "@/components/ui/DownloadPdfButton";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { Icon } from "@/components/ui/Icon";
import { useReopenProposal } from "@/hooks/proposals/useReopenProposal";
import type { useSendProposal } from "@/hooks/delivery/useSendProposal";
import { NOT_RECORDED, type NotRecorded } from "@/lib/client-email/notRecorded";
import { formatMoment } from "@/lib/format/dates";
import type { Proposal } from "@/types/proposal";
import type { ReviewStatus } from "@/types/review";

type ApprovedPanelProps = {
  proposal: Proposal;
  review: ReviewStatus;
  send: ReturnType<typeof useSendProposal>;
  notRecorded: NotRecorded | null;
};

function describe({ status, clientEmail, details, problem }: Proposal, notRecorded: NotRecorded | null) {
  if (status === "sent" && clientEmail) {
    return {
      title: "Sent to the client",
      text: `Gmail accepted the email to ${clientEmail.to}: ${formatMoment(clientEmail.at)}. If the address is wrong, Gmail sends a warning to the inbox it was sent from.`,
    };
  }
  if (clientEmail?.state === "unknown") return { title: "Not confirmed", text: "Check the Sent folder first, then answer the question on this page." };
  if (notRecorded) return { title: NOT_RECORDED[notRecorded].title, text: NOT_RECORDED[notRecorded].next };
  if (clientEmail?.state === "sending") return { title: "Sending…", text: "This can take up to a minute. This page updates by itself." };
  if (status === "delivery_failed" || problem) return { title: "Not sent yet", text: `${details.client_name} has nothing yet.` };
  return { title: "Ready to send", text: `It goes to ${details.client_name} once. The button locks after the first click.` };
}

/** The main action after approval, and what else can be done. */
export function ApprovedPanel({ proposal, review, send, notRecorded }: ApprovedPanelProps) {
  const reopen = useReopenProposal(proposal.id);
  const { title, text } = describe(proposal, notRecorded);
  const canChange = !notRecorded && ["approved", "delivery_failed"].includes(proposal.status) && !["sending", "unknown"].includes(proposal.clientEmail?.state ?? "");

  return (
    <section className="flex flex-col gap-3.5 rounded-[20px] bg-panel p-6 text-bright-ink">
      <h2 className="font-heading text-2xl leading-[1.1] font-bold tracking-[-0.015em]">{title}</h2>
      <p role="status" className="text-[15px] leading-normal text-bright-muted wrap-anywhere">{text}</p>
      {/* After a failure, the red box above has the button to try again. */}
      {canChange && proposal.status === "approved" && !proposal.problem && (
        <Button variant="bright" size="large" icon="send" disabled={reopen.isPending} busy={send.isPending} busyLabel="Sending…" onClick={() => send.mutate()}>
          Send to client
        </Button>
      )}
      {/* A failed PDF and an unrecorded email have their own box, with what to do next. */}
      <ErrorNotice error={proposal.problem?.code === "pdf_failed" || notRecorded ? reopen.error : (send.error ?? reopen.error)} />
      <DownloadPdfButton path={`/api/proposals/${proposal.id}/pdf`} variant="brightOutline" />
      <a href={`/p/${review.shareToken}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-bright-ink">
        See the page your client gets <span className="ml-0.5 inline-block align-middle"><Icon name="arrowRight" size={14} /></span>
      </a>
      {canChange && (
        <ConfirmButton
          label="Edit proposal"
          icon="pencil"
          question="Editing cancels the approval, and the client's link stops working. A manager will need to approve it again."
          confirmLabel="Cancel the approval and edit"
          busyLabel="Opening…"
          busy={reopen.isPending}
          disabled={send.isPending}
          onConfirm={() => reopen.mutate()}
        />
      )}
    </section>
  );
}
