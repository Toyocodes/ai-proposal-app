import type { Snapshot } from "./review";

/** The approved copy, as the client sees it. */
export type SharedProposal = { snapshot: Snapshot; approvedAt: string };
