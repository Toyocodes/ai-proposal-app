import "server-only";
import { z } from "zod";
import { RouteError } from "@/lib/api/RouteError";
import { explainFailure, technicalDetail } from "@/lib/errors/explainFailure";
import { callDatabase } from "@/lib/supabase/callDatabase";
import type { TeamNotice } from "@/types/team";
import { ROLES, type CurrentUser } from "@/types/user";
import { createAccount, removeAccount } from "./account";
import { logTeamFailure } from "./logTeamFailure";
import { throwIfRefused } from "./refusals";
import { sendInvite, type ReservedInvite } from "./sendInvite";

export const newPersonSchema = z.object({
  name: z
    .string("Enter their full name.")
    .trim()
    .min(1, "Enter their full name.")
    .max(120, "Keep the name under 120 characters.")
    // Their name goes in an email, so it can't be a web address or a message.
    .regex(/^\p{L}(?:[\p{L}\p{M} '’-]|\.(?=\s|$))*$/u, "Use only letters, spaces, hyphens and apostrophes in the name."),
  email: z
    .email("Enter a full email address, like name@company.com.")
    .max(254, "That email is too long.")
    .transform((email) => email.toLowerCase()),
  role: z.enum(ROLES, "Choose a role."),
});

export type NewPerson = z.infer<typeof newPersonSchema>;

/** Creates the login account, saves the person, then emails them. If that email fails, they stay on the team. */
export async function addPerson(actor: CurrentUser, { name, email, role }: NewPerson): Promise<TeamNotice> {
  const person = { p_actor: actor.id, p_name: name, p_email: email, p_role: role };
  throwIfRefused(await callDatabase<object>("check_new_person", person));

  const { id, invite } = await save(actor, person);
  const notice = await sendInvite(invite, actor.fullName, id);
  if (notice.tone === "ok") return { ...notice, text: `Added. ${notice.text}` };
  return { ...notice, text: `Added, but ${notice.text.charAt(0).toLowerCase()}${notice.text.slice(1)}` };
}

type PersonArgs = { p_actor: string; p_name: string; p_email: string; p_role: string };

async function save(actor: CurrentUser, person: PersonArgs): Promise<{ id: string; invite: ReservedInvite }> {
  let id: string | null = null;
  try {
    id = await createAccount(person.p_email);
    const invite = await callDatabase<ReservedInvite | { error: string }>("add_person", { ...person, p_person: id });
    throwIfRefused(invite);
    return { id, invite };
  } catch (error) {
    if (id) await removeAccount(id);
    if (error instanceof RouteError) throw error;
    const message = `We couldn't add this person because ${explainFailure(error)}. Nothing was saved. Try again.`;
    await logTeamFailure({ actorId: actor.id, event: "add_failed", message: `${person.p_name} wasn't added because ${explainFailure(error)}.`, error });
    throw new RouteError(500, "add_failed", message, true, technicalDetail(error));
  }
}
