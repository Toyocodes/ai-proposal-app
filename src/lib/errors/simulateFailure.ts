import "server-only";

export type SimulatedFailure = "pdf" | "client_email" | "client_email_unknown" | "client_email_record";

/** Whether SIMULATE_FAILURE lists this step. Only in "npm run dev": the live site ignores it. */
export function isSimulated(step: SimulatedFailure): boolean {
  if (process.env.NODE_ENV !== "development") return false;
  return (process.env.SIMULATE_FAILURE ?? "").split(",").some((name) => name.trim() === step);
}

export function simulateFailure(step: SimulatedFailure): void {
  if (isSimulated(step)) throw new Error(`Test failure from SIMULATE_FAILURE=${step}`);
}
