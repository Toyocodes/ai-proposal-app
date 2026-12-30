"use client";

import { useState } from "react";
import { ActivityList } from "@/components/proposals/shared/ActivityList";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { PageHeader } from "@/components/ui/PageHeader";
import { TwoColumns } from "@/components/ui/TwoColumns";
import { useTeam } from "@/hooks/team/useTeam";
import type { Team } from "@/types/team";
import { AddPersonForm } from "./AddPersonForm";
import { PeopleTable } from "./PeopleTable";
import { PersonPanel } from "./PersonPanel";
import { TeamWarnings } from "./TeamWarnings";

function TeamContent({ team }: { team: Team }) {
  const [managedId, setManagedId] = useState<string | null>(null);
  const managed = team.people.find(({ id }) => id === managedId);
  return (
    <>
      {team.isAdmin && <TeamWarnings team={team} onManage={setManagedId} />}
      <TwoColumns
        sideFirst
        side={
          <>
            {managed && <PersonPanel key={managed.id} person={managed} people={team.people} onClose={() => setManagedId(null)} />}
            <AddPersonForm roles={team.addableRoles} />
          </>
        }
      >
        <PeopleTable team={team} onManage={setManagedId} />
        {team.activity.length > 0 && <ActivityList activity={team.activity} />}
      </TwoColumns>
    </>
  );
}

export function TeamScreen({ isAdmin, title }: { isAdmin: boolean; title: string }) {
  const { data, error, isPending, isFetching, refetch } = useTeam();
  const description = isAdmin
    ? "Add people, change what they can do, and move proposals when someone leaves."
    : "See who's on the team, and add salespeople.";
  return (
    <>
      <PageHeader title={title} description={description} />
      {isPending && <Card title="People" description="Loading…" />}
      {error && (
        <Card>
          <ErrorNotice error={error} />
          <Button className="self-start" icon="refresh" busy={isFetching} onClick={() => refetch()}>
            Try again
          </Button>
        </Card>
      )}
      {data && <TeamContent team={data} />}
    </>
  );
}
