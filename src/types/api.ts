/** Every API route returns this shape when something goes wrong. */
export type ApiErrorBody = {
  error: {
    code: string;
    /** Plain language: what failed and why, ready to show on screen. Never just a status code. */
    message: string;
    canRetry: boolean;
    /** The exact technical error, for logged-in staff only. */
    detail?: string;
  };
};
