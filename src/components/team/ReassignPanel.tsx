"use client";

import { useState } from "react";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { SelectField } from "@/components/ui/Field";
import type { useReassignProposals } from "@/hooks/team/useReassignProposals";
import { STATUS_DISPLAY } from "@/lib/proposals/statusDisplay";
import type { TeamMember } from "@/types/team";

type ReassignPanelProps = { person: TeamMember; people: TeamMember[]; reassign: ReturnType<typeof useReassignProposals> };

/** Moves everything that hasn't been sent to one active salesperson. */
export function ReassignPanel({ person: { name, openProposals }, people, reassign }: ReassignPanelProps) {
  const [newOwnerId, setNewOwnerId] = useState("");
  const candidates = people.filter(({ role, status }) => role === "salesperson" && status === "active");
  const newOwner = candidates.find(({ id }) => id === newOwnerId);
  return (
    <section aria-label="Move proposals" className="flex flex-col gap-3 rounded-[14px] bg-subtle p-4">
      <h3 className="font-semibold">
        {openProposals.length === 1 ? "1 open proposal needs" : `${openProposals.length} open proposals need`} a new owner
      </h3>
      <ul className="flex flex-col gap-1.5 text-sm">
        {openProposals.map(({ company, client, status }, index) => (
          <li key={index} className="wrap-anywhere">
            <strong className="font-semibold">{company}</strong>, {client}: {STATUS_DISPLAY[status].label}
          </li>
        ))}
      </ul>
      {candidates.length === 0 ? (
        <p className="text-sm">There&apos;s no active salesperson to move them to. Add one first.</p>
      ) : (
        <>
          <SelectField
            id="new-owner"
            label="New owner"
            value={newOwnerId}
            onChange={(event) => setNewOwnerId(event.target.value)}
            options={[{ value: "", label: "Choose a salesperson" }, ...candidates.map(({ id, name }) => ({ value: id, label: name }))]}
          />
          <ConfirmButton
            label="Move proposals"
            question={`Move everything from ${name} to ${newOwner?.name}? Proposals that were submitted or approved go back to draft, because the salesperson's name on them changes.`}
            confirmLabel="Yes, move them"
            busyLabel="Moving…"
            busy={reassign.isPending}
            disabled={!newOwner}
            onConfirm={() => reassign.mutate(newOwnerId)}
          />
        </>
      )}
    </section>
  );
}
