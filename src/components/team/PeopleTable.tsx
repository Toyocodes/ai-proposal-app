"use client";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { StatusPill } from "@/components/ui/StatusPill";
import { Cell, Row, Table } from "@/components/ui/Table";
import { usePagination } from "@/hooks/shared/usePagination";
import { ROLE_LABEL } from "@/lib/auth/roles";
import type { Team, TeamMember } from "@/types/team";
import { MemberStatus } from "./MemberStatus";

function Person({ person: { name, email, role, isYou } }: { person: TeamMember }) {
  return (
    <div className="flex items-center gap-[13px]">
      <Avatar name={name} role={role} />
      <div className="min-w-[150px] wrap-anywhere">
        <span className="font-semibold">{isYou ? `${name} (you)` : name}</span>
        <div className="text-[13px] text-muted">{email}</div>
      </div>
    </div>
  );
}

function Action({ person, onManage }: { person: TeamMember; onManage: (id: string) => void }) {
  if (person.canManage || person.canInvite) {
    return (
      <Button variant="subtle" size="small" aria-label={`Manage ${person.name}`} onClick={() => onManage(person.id)}>
        Manage
      </Button>
    );
  }
  return <span className="text-[13px] text-muted">{person.isProtected ? "Demo account" : ""}</span>;
}

function OpenProposals({ person: { openProposals, needsNewOwner } }: { person: TeamMember }) {
  if (openProposals.length === 0) return null;
  const text = `${openProposals.length} open proposal${openProposals.length === 1 ? "" : "s"}`;
  return <div className={`text-[13px] ${needsNewOwner ? "font-semibold text-warn" : "text-muted"}`}>{text}</div>;
}

/** Everyone, active people first. */
export function PeopleTable({ team: { people }, onManage }: { team: Team; onManage: (id: string) => void }) {
  const { visible, ...pages } = usePagination(people);
  return (
    <section className="overflow-hidden rounded-[20px] border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-[18px]">
        <h2 className="font-heading text-xl font-bold tracking-[-0.01em]">People</h2>
        <StatusPill tone="neutral">{`${people.filter(({ status }) => status === "active").length} active`}</StatusPill>
      </div>
      <Table label="People" columns={["Person", "Role", "Status", "Action"]}>
        {visible.map((person) => (
          <Row key={person.id} heading={<Person person={person} />}>
            <Cell>
              {ROLE_LABEL[person.role]}
              <OpenProposals person={person} />
            </Cell>
            <Cell>
              <MemberStatus person={person} />
            </Cell>
            <Cell>
              <Action person={person} onManage={onManage} />
            </Cell>
          </Row>
        ))}
      </Table>
      <Pagination pages={pages} />
    </section>
  );
}
