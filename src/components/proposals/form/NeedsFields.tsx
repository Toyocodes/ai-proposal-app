import { Card } from "@/components/ui/Card";
import { TextAreaField } from "@/components/ui/Field";
import type { IntakeForm } from "@/hooks/intake-form/useIntakeForm";
import { FieldGrid } from "./FieldGrid";

export function NeedsFields({ field }: { field: IntakeForm["field"] }) {
  return (
    <Card title="What do they need?" description="Plain notes are fine. Claude will tidy the wording.">
      <TextAreaField {...field("client_needs_summary")} label="Summary of client's needs" rows={3} required />
      <FieldGrid>
        <TextAreaField {...field("project_scope")} label="Project scope" rows={4} />
        <TextAreaField {...field("goals_and_objectives")} label="Goals and objectives" rows={4} />
      </FieldGrid>
      <TextAreaField {...field("recommended_services")} label="Recommended services or deliverables" rows={2} />
    </Card>
  );
}
