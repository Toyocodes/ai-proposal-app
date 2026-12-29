import { z } from "zod";
import type { ProposalDetails } from "@/types/proposal";

const required = (missing: string, max: number) =>
  z.string(missing).trim().min(1, missing).max(max, `Keep this under ${max.toLocaleString("en-GB")} characters.`);

const optional = (max: number) =>
  z.string("Check this field.").trim().max(max, `Keep this under ${max.toLocaleString("en-GB")} characters.`);

const todayInLagos = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());

/** Used by the form for instant messages, and again by the server, which has the final say. */
export const intakeSchema = z.object({
  client_name: required("Enter the client's name.", 200),
  client_email: required("Enter the client's email.", 254).pipe(z.email("Enter a valid email address.")),
  company_name: required("Enter the company name.", 200),
  date_of_call: z.iso
    .date("Enter the date of the call.")
    .refine((date) => date <= todayInLagos(), "The call can't be in the future.")
    .refine((date) => date >= "2000-01-01", "Check the year."),
  client_needs_summary: required("Describe what the client needs.", 10_000),
  project_scope: optional(10_000),
  goals_and_objectives: optional(10_000),
  recommended_services: optional(10_000),
  proposed_timeline: optional(500),
  estimated_pricing: optional(500),
  supporting_material: optional(20_000),
}) satisfies z.ZodType<ProposalDetails>;
