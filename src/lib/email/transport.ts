import "server-only";
import nodemailer from "nodemailer";
import { requireEnv } from "@/lib/env/requireEnv";

type Options = {
  /** Called when Gmail starts receiving the message. Before this, it can't have been sent. */
  onHandover?: () => void;
};

/** Nodemailer only says how far it got in its log, so we watch for the one line that matters. */
function watchFor(onHandover: () => void) {
  const ignore = () => {};
  const debug = (entry: { tnx?: string }, message?: unknown) => {
    if (entry.tnx === "client" && message === "DATA") onHandover();
  };
  return { level: ignore, trace: ignore, debug, info: ignore, warn: ignore, error: ignore, fatal: ignore };
}

/** Gmail over a secure connection, with short limits so a request can't hang. */
export function createGmailTransport({ onHandover }: Options = {}) {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: requireEnv("GMAIL_USER"),
      // Google shows the app password in groups of four; the spaces aren't part of it.
      pass: requireEnv("GMAIL_APP_PASSWORD").replace(/\s+/g, ""),
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    ...(onHandover && { logger: watchFor(onHandover), transactionLog: true }),
  });
}
