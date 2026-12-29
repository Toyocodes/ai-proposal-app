import { Card } from "@/components/ui/Card";
import { TextField } from "@/components/ui/Field";
import type { IntakeForm } from "@/hooks/intake-form/useIntakeForm";
import { FieldGrid } from "./FieldGrid";

type ClientFieldsProps = { field: IntakeForm["field"]; salespersonName: string };

export function ClientFields({ field, salespersonName }: ClientFieldsProps) {
  return (
    <Card title="Who is it for?" description={`Salesperson: ${salespersonName}, from your login.`}>
      <FieldGrid>
        <TextField {...field("client_name")} label="Client name" required />
        <TextField {...field("client_email")} label="Client email" type="email" required />
        <TextField {...field("company_name")} label="Company" required />
        <TextField {...field("date_of_call")} label="Date of call" type="date" required />
      </FieldGrid>
    </Card>
  );
}
