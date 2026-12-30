import type { Proposal } from "@/types/proposal";

/** The manager's comment, kept on screen until the proposal is submitted again. */
export function ChangesRequested({ review }: { review: Proposal["review"] }) {
  if (review?.decision !== "rejected") return null;
  return (
    <section className="flex flex-col gap-1.5 rounded-[20px] bg-bad-bg px-6 py-5 text-bad">
      <h2 className="font-heading text-xl leading-tight font-bold">{review.decidedByName} asked for changes</h2>
      <p className="text-[15px] leading-normal font-semibold wrap-anywhere whitespace-pre-line">“{review.comment}”</p>
    </section>
  );
}
