"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { useEmailPreview } from "@/hooks/delivery/useEmailPreview";
import { greetingName } from "@/lib/format/names";
import type { Proposal } from "@/types/proposal";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <dt className="w-[72px] flex-none text-muted">{label}</dt>
      <dd className="min-w-0 wrap-anywhere">{children}</dd>
    </div>
  );
}

/** The exact email, drawn from the same lines the server sends. */
export function EmailPreviewCard({ proposal, reviewId }: { proposal: Proposal; reviewId: string }) {
  const { data: email, error, isPending, isFetching, refetch } = useEmailPreview(proposal.id, reviewId);
  const client = greetingName(proposal.details.client_name);
  const title = proposal.status === "sent" ? `What ${client} received` : `What ${client} will receive`;

  if (isPending) return <Card title={title} description="Loading the email…" />;
  if (error) {
    return (
      <Card title={title}>
        <ErrorNotice error={error} />
        <Button className="self-start" icon="refresh" busy={isFetching} onClick={() => refetch()}>
          Try again
        </Button>
      </Card>
    );
  }
  return (
    <section className="overflow-hidden rounded-[20px] border border-line bg-surface">
      <div className="flex flex-col gap-1 px-[26px] pt-[22px] pb-[18px]">
        <h2 className="font-heading text-xl font-bold tracking-[-0.01em]">{title}</h2>
        <p className="text-sm text-muted">This is the exact email.</p>
      </div>
      <dl className="flex flex-col gap-2 border-y border-line bg-subtle px-[26px] py-4 text-[15px]">
        <Field label="To">{email.to}</Field>
        <Field label="Subject">{email.subject}</Field>
        <Field label="Attached">{email.attachment}</Field>
      </dl>
      <div className="flex flex-col gap-3.5 px-[26px] pt-6 pb-7 text-base leading-[1.6]">
        {email.lines.map((line, index) => (
          <p key={index} className="max-w-[62ch] wrap-anywhere whitespace-pre-line">
            {typeof line === "string" ? (
              line
            ) : (
              <>
                {line.before}{" "}
                <a href={line.url} target="_blank" rel="noreferrer" className="font-semibold">
                  {line.link}
                </a>
              </>
            )}
          </p>
        ))}
      </div>
    </section>
  );
}
