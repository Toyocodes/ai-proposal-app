"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { DownloadPdfButton } from "@/components/ui/DownloadPdfButton";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { TechnicalDetails } from "@/components/ui/TechnicalDetails";
import { useResolveSend } from "@/hooks/delivery/useResolveSend";
import type { useSendProposal } from "@/hooks/delivery/useSendProposal";
import { ApiError } from "@/lib/api/apiFetch";
import { NOT_RECORDED, type NotRecorded } from "@/lib/client-email/notRecorded";
import type { ClientEmail, Proposal } from "@/types/proposal";

const technicalDetailOf = (error: Error | null) => (error instanceof ApiError ? error.detail : null);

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

/** Why we can't say whether it went. Never blames Gmail unless Gmail really didn't answer. */
function whyUnconfirmed({ noAnswer }: ClientEmail, notRecorded: NotRecorded | null): string {
  if (notRecorded) return NOT_RECORDED[notRecorded].reason;
  if (noAnswer) return "The connection dropped before Gmail answered.";
  return "The app stopped before it could save the result, so we don't know whether Gmail got the email.";
}

type UnconfirmedProps = SendProblemProps & { email: ClientEmail };

function Unconfirmed({ proposal, send, notRecorded, email }: UnconfirmedProps) {
  const resolve = useResolveSend(proposal.id, email.id);
  const answer = (wasSent: boolean) => {
    // The old warning is answered now, so it mustn't come back.
    send.reset();
    resolve.mutate(wasSent);
  };
  const answering = resolve.isPending ? resolve.variables : null;
  return (
    <Panel title="We can't confirm whether this was sent" detail={notRecorded ? (proposal.problem?.detail ?? technicalDetailOf(send.error)) : email.detail}>
      <p className="text-[15px] leading-normal">
        {whyUnconfirmed(email, notRecorded)} Check the Sent folder to confirm: open the Gmail account that sends for Koya
        Talent, and look for an email to {email.to}. We won&apos;t send another until you tell us, so the client can&apos;t get it twice.
      </p>
      <div className="flex flex-wrap gap-2.5">
        <Button variant="danger" icon="check" disabled={resolve.isPending} busy={answering === true} busyLabel="Saving…" onClick={() => answer(true)}>
          It&apos;s there: it was sent
        </Button>
        <Button variant="dangerOutline" disabled={resolve.isPending} busy={answering === false} busyLabel="Saving…" onClick={() => answer(false)}>
          It&apos;s not there
        </Button>
        <DownloadPdfButton path={`/api/proposals/${proposal.id}/pdf`} variant="dangerOutline" />
      </div>
      <ErrorNotice error={resolve.error} />
    </Panel>
  );
}

type SendProblemProps = {
  proposal: Proposal;
  send: ReturnType<typeof useSendProposal>;
  notRecorded: NotRecorded | null;
};

/** What went wrong with sending, and what to do next. Shows nothing when all is well. */
export function SendProblem({ proposal, send, notRecorded }: SendProblemProps) {
  const { clientEmail, problem, status } = proposal;
  if (clientEmail?.state === "unknown") {
    return <Unconfirmed proposal={proposal} send={send} notRecorded={notRecorded} email={clientEmail} />;
  }
  if (notRecorded) {
    const { title, message, next } = NOT_RECORDED[notRecorded];
    return (
      <Panel title={title} detail={problem?.detail ?? technicalDetailOf(send.error)}>
        <p className="text-[15px] leading-normal">
          {message} {next}
        </p>
      </Panel>
    );
  }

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
