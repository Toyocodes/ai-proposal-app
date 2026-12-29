import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/Field";
import type { IntakeForm } from "@/hooks/intake-form/useIntakeForm";
import { FieldGrid } from "./FieldGrid";

export function TermsFields({ field }: { field: IntakeForm["field"] }) {
  return (
    <Card
      title="Timeline and price"
      description="Not agreed yet? Leave them blank and fill them in before approval. They appear exactly as you type them."
    >
      <FieldGrid>
        <TextField {...field("proposed_timeline")} label="Proposed timeline" placeholder="e.g. 6 weeks" />
        <TextField {...field("estimated_pricing")} label="Estimated price" placeholder="e.g. 5,000 USD" />
      </FieldGrid>
    </Card>
  );
}
