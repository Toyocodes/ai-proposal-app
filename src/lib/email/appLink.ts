import "server-only";
import { requireEnv } from "@/lib/env/requireEnv";

/** A full address for a page of this app, for use in emails. */
export const appLink = (path: string) => requireEnv("APP_URL").replace(/\/+$/, "") + path;
