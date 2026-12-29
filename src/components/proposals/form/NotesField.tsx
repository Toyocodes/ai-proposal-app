import { Card } from "@/components/ui/Card";
import { TextAreaField } from "@/components/ui/Field";
import type { IntakeForm } from "@/hooks/intake-form/useIntakeForm";

export function NotesField({ field }: { field: IntakeForm["field"] }) {
  return (
    <Card
      title="Call notes"
      description="Optional. Paste notes or details from a past proposal. Claude uses only what's relevant."
    >
      <TextAreaField {...field("supporting_material")} label="Supporting material" rows={4} />
    </Card>
  );
}
