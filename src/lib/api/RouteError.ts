/** Thrown inside an API route to send this exact message to the screen. */
export class RouteError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly canRetry = false,
  ) {
    super(message);
    this.name = "RouteError";
  }
}
