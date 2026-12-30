import "server-only";

type SmtpError = Error & { code?: string; responseCode?: number };

/** Finishes the sentence "The email wasn't sent because ...", in words a non-technical person understands. */
export function explainEmailError(error: unknown, to: string): string {
  const { message = "", code = "", responseCode = 0 } = (error ?? {}) as SmtpError;
  if (message.startsWith("Missing environment variable")) {
    return "an email setting is missing on the server. Whoever manages the app needs to add it";
  }
  if (/daily (user )?sending|5\.4\.5|sending limit/i.test(message)) {
    return "Gmail's daily sending limit has been reached. It resets within 24 hours";
  }
  if (code === "EAUTH" || responseCode === 535 || responseCode === 534) {
    return "Gmail rejected the app's password. Whoever manages the app needs to check it";
  }
  if (code === "EENVELOPE") return `Gmail didn't accept the address ${to}. Check it for a typing mistake`;
  if (responseCode >= 400 && responseCode < 500) return "Gmail is refusing emails for the moment. Try again in a few minutes";
  if (responseCode >= 500) return "Gmail refused the message";
  if (["EDNS", "ECONNECTION", "ETIMEDOUT", "ESOCKET", "ETLS"].includes(code)) return "Gmail couldn't be reached";
  return "of an unexpected fault while sending it";
}

/** The exact error, without the message Gmail was given. */
export function emailErrorDetail(error: unknown): string {
  if (!(error instanceof Error)) return String(error).slice(0, 2000);
  const { code, responseCode } = error as SmtpError;
  return [`${error.name}: ${error.message}`, code && `code ${code}`, responseCode && `SMTP ${responseCode}`]
    .filter(Boolean)
    .join(" | ")
    .slice(0, 2000);
}
