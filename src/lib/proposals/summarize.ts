import { NOT_RECORDED, readNotRecorded } from "@/lib/client-email/notRecorded";
import { firstName } from "@/lib/format/names";
import { describeNotices } from "@/lib/notices/describeNotices";
import type { ProposalStatus, ProposalSummary } from "@/types/proposal";
import type { EmailState, ReviewStatus } from "@/types/review";
import { STATUS_DISPLAY } from "./statusDisplay";

export type Facts = {
  company: string;
  status: ProposalStatus;
  isWriting: boolean;
  hasDraft: boolean;
  /** The code of the last recorded problem. */
  problem: string | null;
  gaps: number;
  checks: number;
  review: ReviewStatus | null;
  clientEmail: EmailState | null;
};

type Summary = Pick<ProposalSummary, "status" | "nextStep" | "filters" | "card">;

const count = (number: number, noun: string) => `${number} ${noun}${number === 1 ? "" : "s"}`;

/** The one place that decides what a proposal's status, next step and card say. */
export function summarize(facts: Facts): Summary {
  const { status, isWriting, clientEmail } = facts;
  if (isWriting) return { status: { tone: "info", label: "Claude is writing" }, nextStep: "Wait for Claude to finish", filters: [], card: null };
  if (clientEmail === "sending" && readNotRecorded(facts.problem)) return notRecorded(facts);
  if (clientEmail === "sending") return { status: { tone: "info", label: "Sending" }, nextStep: "Wait for the email to go", filters: [], card: null };
  if (clientEmail === "unknown") return unconfirmed(facts);
  if (status === "draft" || status === "needs_input") return beforeSubmitting(facts);
  if (status === "rejected") return rejected(facts);
  if (status === "pending_approval") return waiting(facts);
  if (status === "approved") return approved(facts);
  return afterSending(facts);
}

function beforeSubmitting({ company, hasDraft, problem, gaps, checks }: Facts): Summary {
  const needsInput = (label: Summary["status"], nextStep: string, why: string): Summary => ({
    status: label,
    nextStep,
    filters: ["needs_you"],
    card: { key: "input", text: `${company}: ${why}` },
  });
  if (!hasDraft && problem) return needsInput({ tone: "bad", label: "Draft failed" }, "Open it and try again", "Claude couldn't write the draft");
  if (!hasDraft) return needsInput({ tone: "neutral", label: "No draft yet" }, "Generate the draft", "no draft yet");
  if (gaps + checks === 0) return needsInput(STATUS_DISPLAY.draft, "Submit it for approval", "ready to submit");

  const missing = gaps > 0 ? `${count(gaps, "detail")} missing` : "";
  const unchecked = checks > 0 ? `${count(checks, "fact")} to check` : "";
  const nextStep = gaps > 0 ? `Fill in ${count(gaps, "detail")}` : `Check ${count(checks, "fact")}`;
  return needsInput(STATUS_DISPLAY.needs_input, nextStep, [missing, unchecked].filter(Boolean).join(", "));
}

function rejected({ company, review }: Facts): Summary {
  const manager = firstName(review?.decidedByName ?? "Your manager");
  return {
    status: STATUS_DISPLAY.rejected,
    nextStep: `Make the changes ${manager} asked for`,
    filters: ["needs_you"],
    card: { key: "input", text: `${company}: ${manager} asked for changes` },
  };
}

function waiting({ company, review, problem }: Facts): Summary {
  const notices = review?.managerNotices ?? [];
  if (describeNotices(notices, "manager").allTold) {
    const who = notices.length === 1 ? firstName(notices[0].name) : "a manager";
    return {
      status: STATUS_DISPLAY.pending_approval,
      nextStep: `Wait for ${who} to decide`,
      filters: ["with_manager"],
      card: { key: "waiting", text: `${company}: with ${who}` },
    };
  }
  const noManager = problem === "no_manager";
  const someTold = notices.some(({ state }) => state === "sent");
  return {
    status: { tone: "bad", label: noManager ? "No manager" : "Manager not told" },
    nextStep: noManager ? "Ask an admin to add a manager" : "Email the manager again",
    filters: ["needs_you", "with_manager"],
    card: {
      key: "email",
      text: `${company}: ${noManager ? "there's no manager to approve it" : someTold ? "some managers weren't notified" : "the manager wasn't notified"}`,
    },
  };
}

function approved({ company, review, problem }: Facts): Summary {
  if (problem === "pdf_failed") {
    return {
      status: { tone: "bad", label: "PDF failed" },
      nextStep: "Open it and try again",
      filters: ["needs_you"],
      card: { key: "email", text: `${company}: the PDF couldn't be created` },
    };
  }
  return {
    status: STATUS_DISPLAY.approved,
    nextStep: "Send it to the client",
    filters: ["needs_you"],
    card: { key: "ready", text: `${company}: approved by ${firstName(review?.decidedByName ?? "a manager")}` },
  };
}

function notRecorded({ company, problem }: Facts): Summary {
  const { title, card } = NOT_RECORDED[readNotRecorded(problem)!];
  return {
    status: { tone: "bad", label: title },
    nextStep: "Don't send it again. Check back in 3 minutes",
    filters: ["needs_you"],
    card: { key: "email", text: `${company}: ${card}` },
  };
}

function unconfirmed({ company }: Facts): Summary {
  return {
    status: { tone: "bad", label: "Not confirmed" },
    nextStep: "Check the Sent folder, then say if it went",
    filters: ["needs_you"],
    card: { key: "email", text: `${company}: we can't confirm it was sent` },
  };
}

function afterSending({ company, status, problem }: Facts): Summary {
  if (status === "delivery_failed") {
    return {
      status: STATUS_DISPLAY.delivery_failed,
      nextStep: "Try again, or download the PDF",
      filters: ["needs_you"],
      card: { key: "email", text: `${company}: retry or download the PDF` },
    };
  }
  if (problem === "pdf_failed") {
    return {
      status: STATUS_DISPLAY.sent,
      nextStep: "Check the PDF: a download failed",
      filters: ["needs_you", "sent"],
      card: { key: "input", text: `${company}: a PDF download failed` },
    };
  }
  return { status: STATUS_DISPLAY.sent, nextStep: "Nothing to do", filters: ["sent"], card: null };
}
