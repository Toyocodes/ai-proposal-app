import { StatusPill } from "@/components/ui/StatusPill";
import { tones, type Tone } from "@/components/ui/tones";
import { formatMoment } from "@/lib/format/dates";
import { findGaps } from "@/lib/proposals/findGaps";
import type { Review } from "@/types/review";

function Tile({ tone, label, children }: { tone: Tone; label: string; children: string }) {
  return (
    <div className={`flex min-w-0 flex-[1_1_175px] flex-col gap-1 rounded-2xl px-[18px] py-4 ${tones[tone]}`}>
      <span className="text-sm font-medium">{label}</span>
      <span className="font-heading text-[26px] leading-[1.1] font-bold tracking-[-0.02em] wrap-anywhere">{children}</span>
    </div>
  );
}

function ReviewPill({ review }: { review: Review }) {
  if (review.isCancelled) return <StatusPill tone="neutral">Taken back to edit</StatusPill>;
  if (review.decision === "approved") return <StatusPill tone="ok" icon="check">Approved</StatusPill>;
  if (review.decision === "rejected") return <StatusPill tone="warn">Changes requested</StatusPill>;
  return <StatusPill tone="info" icon="clock">Waiting for you</StatusPill>;
}

/** The three things a manager checks first. */
export function ReviewSummaryCard({ review }: { review: Review }) {
  const { details } = review.snapshot;
  const gaps = findGaps(details).map(({ label }) => label);
  return (
    <section className="flex flex-col gap-[22px] rounded-[20px] border border-line bg-surface p-7 max-[480px]:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <h2 className="font-heading text-[28px] leading-tight font-bold tracking-[-0.01em] wrap-anywhere">{details.company_name}</h2>
          <p className="text-[15px] text-muted">
            From {review.submittedByName}. Submitted: {formatMoment(review.submittedAt)}
          </p>
        </div>
        <ReviewPill review={review} />
      </div>
      <div className="flex flex-wrap gap-3">
        <Tile tone="warn" label="Price">{details.estimated_pricing || "Missing"}</Tile>
        <Tile tone="info" label="Timeline">{details.proposed_timeline || "Missing"}</Tile>
        <Tile tone={gaps.length ? "bad" : "ok"} label="Missing details">{gaps.join(", ") || "None"}</Tile>
      </div>
    </section>
  );
}
