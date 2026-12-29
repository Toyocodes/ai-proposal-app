import { z } from "zod";
import type { ProposalDetails } from "@/types/proposal";

/** The fields Claude may quote from. Price and timeline are left out because it never sees them. */
export const SOURCE_FIELDS = [
  "client_name",
  "company_name",
  "date_of_call",
  "client_needs_summary",
  "project_scope",
  "goals_and_objectives",
  "recommended_services",
  "supporting_material",
] as const satisfies (keyof ProposalDetails)[];

export const draftedSectionSchema = z.object({
  body: z.string(),
  sources: z.array(z.object({ claim: z.string(), field: z.enum(SOURCE_FIELDS), quote: z.string() })),
});
export type DraftedSection = z.infer<typeof draftedSectionSchema>;

export const draftSchema = z.object({
  sections: z.object({
    introduction: draftedSectionSchema,
    proposed_solution: draftedSectionSchema,
    deliverables: draftedSectionSchema,
    timeline: draftedSectionSchema,
    pricing: draftedSectionSchema,
    next_steps: draftedSectionSchema,
  }),
  notes_for_salesperson: z.array(z.string()),
});
