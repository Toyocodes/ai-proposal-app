type Cause = { message: string; code?: string };

/** A failed database call, keeping the code that says why. */
export class DatabaseError extends Error {
  readonly code: string;

  constructor(action: string, cause: Cause) {
    super(`${action}: ${cause.message}${cause.code ? ` (${cause.code})` : ""}`);
    this.name = "DatabaseError";
    this.code = cause.code ?? "";
  }
}
