import "server-only";
import nodemailer from "nodemailer";
import { requireEnv } from "@/lib/env/requireEnv";

/** Gmail over a secure connection, with short limits so a request can't hang. */
export function createGmailTransport() {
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
  });
}
