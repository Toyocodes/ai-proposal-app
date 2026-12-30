"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextField } from "@/components/ui/Field";
import { useAddPerson } from "@/hooks/team/useAddPerson";
import { ROLE_LABEL } from "@/lib/auth/roles";
import type { Role } from "@/types/user";
import { TeamResult } from "./TeamResult";

/** The form keeps its answers if anything fails, and clears once the person is saved. */
export function AddPersonForm({ roles }: { roles: Role[] }) {
  const add = useAddPerson();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const answers = new FormData(form);
    add.mutate(
      { name: String(answers.get("name")), email: String(answers.get("email")), role: answers.get("role") as Role },
      { onSuccess: () => form.reset() },
    );
  }

  return (
    <Card title="Add a person" description="We'll email them a link to set their own password.">
      <form onSubmit={submit} className="flex flex-col gap-4">
        <TextField id="person-name" name="name" label="Full name" autoComplete="off" maxLength={120} required />
        <TextField id="person-email" name="email" label="Work email" type="email" autoComplete="off" required />
        <SelectField
          id="person-role"
          name="role"
          label="Role"
          options={roles.map((role) => ({ value: role, label: ROLE_LABEL[role] }))}
          hint={roles.length === 1 ? "Managers can add salespeople. Ask an admin to add anyone else." : undefined}
        />
        <Button type="submit" icon="plus" busy={add.isPending} busyLabel="Adding…">
          Add and send link
        </Button>
      </form>
      <TeamResult action={add} />
    </Card>
  );
}
