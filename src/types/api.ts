/** Every API route returns this shape when something goes wrong. */
export type ApiErrorBody = {
  error: {
    code: string;
    /** Plain language, ready to show on screen. */
    message: string;
    canRetry: boolean;
  };
};
