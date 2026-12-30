"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/Field";
import type { useUpdatePerson } from "@/hooks/team/useUpdatePerson";
import { ROLE_LABEL } from "@/lib/auth/roles";
import type { TeamMember } from "@/types/team";
import { ROLES, type Role } from "@/types/user";

type RoleFormProps = { person: TeamMember; update: ReturnType<typeof useUpdatePerson> };

export function RoleForm({ person, update }: RoleFormProps) {
  const [role, setRole] = useState<Role>(person.role);
  const leavesProposals = person.role === "salesperson" && role !== "salesperson" && person.openProposals.length > 0;
  return (
    <div className="flex flex-col items-start gap-3">
      <div className="w-full">
        <SelectField
          id="change-role"
          label="Role"
          value={role}
          onChange={(event) => setRole(event.target.value as Role)}
          options={ROLES.map((value) => ({ value, label: ROLE_LABEL[value] }))}
          hint={leavesProposals ? "Their open proposals will need a new owner." : undefined}
        />
      </div>
      <Button variant="outline" disabled={role === person.role} busy={update.isPending} busyLabel="Saving…" onClick={() => update.mutate({ role })}>
        Save role
      </Button>
    </div>
  );
}
