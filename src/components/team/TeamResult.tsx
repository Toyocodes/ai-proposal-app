import { Alert } from "@/components/ui/Alert";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { TechnicalDetails } from "@/components/ui/TechnicalDetails";
import type { TeamNotice } from "@/types/team";

/** How the last action went: done, done with a problem, or refused. */
export function TeamResult({ action: { data, error } }: { action: { data?: TeamNotice; error: Error | null } }) {
  if (error) return <ErrorNotice error={error} />;
  if (!data) return null;
  return (
    <div className="flex flex-col gap-2">
      <Alert tone={data.tone}>{data.text}</Alert>
      {data.detail && <TechnicalDetails>{data.detail}</TechnicalDetails>}
    </div>
  );
}
