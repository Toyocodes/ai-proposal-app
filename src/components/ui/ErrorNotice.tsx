import type { ApiError } from "@/lib/api/apiFetch";
import { Alert } from "./Alert";
import { TechnicalDetails } from "./TechnicalDetails";

type ErrorNoticeProps = { error: (Error & Partial<Pick<ApiError, "detail">>) | null };

/** What went wrong in plain words, with the exact error tucked underneath. */
export function ErrorNotice({ error }: ErrorNoticeProps) {
  if (!error) return null;
  return (
    <div className="flex flex-col gap-2">
      <Alert tone="bad">{error.message}</Alert>
      {error.detail && <TechnicalDetails>{error.detail}</TechnicalDetails>}
    </div>
  );
}
