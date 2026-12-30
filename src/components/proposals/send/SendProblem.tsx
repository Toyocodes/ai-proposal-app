"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { DownloadPdfButton } from "@/components/ui/DownloadPdfButton";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { TechnicalDetails } from "@/components/ui/TechnicalDetails";
import { useResolveSend } from "@/hooks/delivery/useResolveSend";
import type { useSendProposal } from "@/hooks/delivery/useSendProposal";
import type { ClientEmail, Proposal } from "@/types/proposal";

type PanelProps = { title: string; detail?: string | null; children: ReactNode };

function Panel({ title, detail, children }: PanelProps) {
  return (
    <section role="alert" className="flex flex-col gap-2.5 rounded-[20px] bg-bad-bg px-[26px] py-6 text-bad">
      <h2 className="font-heading text-xl leading-tight font-bold">{title}</h2>
      {children}
      {detail && <TechnicalDetails>{detail}</TechnicalDetails>}
    </section>
  );
}

function Unconfirmed({ proposal, email }: { proposal: Proposal; email: ClientEmail }) {
  const resolve = useResolveSend(proposal.id, email.id);
  const answering = resolve.isPending ? resolve.variables : null;
  return (
    <Panel title="We can't confirm whether this was sent" detail={email.detail}>
      <p className="text-[15px] leading-normal">
        The connection dropped before Gmail answered. Open the Sent folder of the Gmail account that sends for Koya Talent,
        and look for an email to {email.to}. We won&apos;t send another until you tell us, so the client can&apos;t get it twice.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <Button variant="danger" icon="check" disabled={resolve.isPending} busy={answering === true} busyLabel="Saving…" onClick={() => resolve.mutate(true)}>
          It&apos;s there: it was sent
        </Button>
        <Button variant="dangerOutline" disabled={resolve.isPending} busy={answering === false} busyLabel="Saving…" onClick={() => resolve.mutate(false)}>
          It&apos;s not there
        </Button>
        <DownloadPdfButton path={`/api/proposals/${proposal.id}/pdf`} variant="dangerOutline" />
      </div>
      <ErrorNotice error={resolve.error} />
    </Panel>
  );
}

type SendProblemProps = { proposal: Proposal; send: ReturnType<typeof useSendProposal> };

/** What went wrong with sending, and what to do next. Shows nothing when all is well. */
export function SendProblem({ proposal, send }: SendProblemProps) {
  const { clientEmail, problem, status } = proposal;
  if (clientEmail?.state === "unknown") return <Unconfirmed proposal={proposal} email={clientEmail} />;

  const isPdf = problem?.code === "pdf_failed";
  if (!problem || (status !== "delivery_failed" && !isPdf)) return null;
  return (
    <Panel
      title={isPdf ? "The PDF couldn't be created" : "The email didn't go out, so the client has nothing yet."}
      detail={problem.detail}
    >
      <p className="text-[15px] leading-normal">{problem.message}</p>
      {!isPdf && (
        <p className="text-[15px] leading-normal">
          The proposal is still approved. Try again, or download the PDF and send it yourself. If the email address is wrong,
          choose Edit proposal to correct it.
        </p>
      )}
      <div className="flex flex-wrap items-start gap-2.5">
        {status !== "sent" && (
          <Button variant="danger" icon="refresh" busy={send.isPending} busyLabel="Sending…" onClick={() => send.mutate()}>
            Try sending again
          </Button>
        )}
        <DownloadPdfButton path={`/api/proposals/${proposal.id}/pdf`} variant="dangerOutline" />
      </div>
    </Panel>
  );
}
