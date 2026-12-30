import { z } from "zod";
import { SECTION_KEYS, type ProposalDetails } from "@/types/proposal";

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

const sectionSchema = <Field extends string>(fields: readonly [Field, ...Field[]]) =>
  z.object({
    body: z.string(),
    sources: z.array(z.object({ claim: z.string(), field: z.enum(fields), quote: z.string() })),
  });

export type DraftedSection = { body: string; sources: { claim: string; field: string; quote: string }[] };

/** Claude decides this first, before it writes anything. */
const supportingMaterialSchema = z.object({
  fit: z.enum(["none_given", "fits", "partly_fits", "does_not_fit"]),
  left_out_note: z.string(),
});

const drafted = sectionSchema(SOURCE_FIELDS);

export const draftSchema = z.object({
  supporting_material: supportingMaterialSchema,
  sections: z.object({
    introduction: drafted,
    proposed_solution: drafted,
    deliverables: drafted,
    timeline: drafted,
    pricing: drafted,
    next_steps: drafted,
  }),
  notes_for_salesperson: z.array(z.object({ section: z.enum(SECTION_KEYS), note: z.string() })),
});

/** One rewritten section, which may also draw on the instruction and on its own current text. */
export const rewriteSchema = z.object({
  supporting_material: supportingMaterialSchema,
  section: sectionSchema([...SOURCE_FIELDS, "instruction", "current_text"]),
  notes_for_salesperson: z.array(z.string()),
});
