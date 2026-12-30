"use client";

import { useEffect, useRef } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { TechnicalDetails } from "@/components/ui/TechnicalDetails";
import { useReassignProposals } from "@/hooks/team/useReassignProposals";
import { useResendInvite } from "@/hooks/team/useResendInvite";
import { useUpdatePerson } from "@/hooks/team/useUpdatePerson";
import { firstName } from "@/lib/format/names";
import type { TeamMember } from "@/types/team";
import { MemberStatus } from "./MemberStatus";
import { ReassignPanel } from "./ReassignPanel";
import { RoleForm } from "./RoleForm";
import { TeamResult } from "./TeamResult";

type PersonPanelProps = { person: TeamMember; people: TeamMember[]; onClose: () => void };

/** Everything that can be done to one person. */
export function PersonPanel({ person, people, onClose }: PersonPanelProps) {
  const update = useUpdatePerson(person.id);
  const resend = useResendInvite(person.id);
  const reassign = useReassignProposals(person.id);
  const isBusy = update.isPending || resend.isPending || reassign.isPending;
  const { name, email, status, canManage, canInvite, inviteProblem } = person;

  // The panel opens above or beside the table, so bring it into view.
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 wrap-anywhere">
          <h2 ref={heading} tabIndex={-1} className="scroll-mt-6 font-heading text-xl font-bold tracking-[-0.01em] outline-none">
            {name}
          </h2>
          <p className="text-sm text-muted">{email}</p>
        </div>
        <Button variant="subtle" size="small" onClick={onClose}>
          Close
        </Button>
      </div>
      <div>
        <MemberStatus person={person} />
      </div>

      {inviteProblem && !resend.data && !resend.error && (
        <>
          <Alert tone="bad">{inviteProblem.message}</Alert>
          {inviteProblem.detail && <TechnicalDetails>{inviteProblem.detail}</TechnicalDetails>}
        </>
      )}
      <TeamResult action={resend} />
      {canInvite && (
        <Button variant="outline" icon="send" busy={resend.isPending} busyLabel="Sending…" disabled={isBusy} onClick={() => resend.mutate()}>
          Send a new link
        </Button>
      )}

      <TeamResult action={reassign} />
      {canManage && person.needsNewOwner && <ReassignPanel person={person} people={people} reassign={reassign} />}

      <TeamResult action={update} />
      {canManage && status !== "deactivated" && (
        <>
          <RoleForm key={person.role} person={person} update={update} />
          <ConfirmButton
            label="Deactivate"
            question={`Deactivate ${name}? They'll be logged out and won't get emails. Their proposals and history are kept, and you can reactivate them later.`}
            confirmLabel="Yes, deactivate"
            busyLabel="Deactivating…"
            busy={update.isPending}
            tone="danger"
            onConfirm={() => update.mutate({ isActive: false })}
          />
        </>
      )}
      {canManage && status === "deactivated" && (
        <Button variant="outline" icon="refresh" busy={update.isPending} disabled={isBusy} onClick={() => update.mutate({ isActive: true })}>
          Reactivate {firstName(name)}
        </Button>
      )}
    </Card>
  );
}
