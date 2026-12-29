import { fillPlaceholders } from "@/lib/proposals/placeholders";
import { splitBody } from "@/lib/proposals/splitBody";
import type { ProposalDetails } from "@/types/proposal";

function FilledText({ text, details }: { text: string; details: ProposalDetails }) {
  return fillPlaceholders(text, details).map((part, index) => {
    if (part.kind === "missing") {
      return (
        <mark key={index} className="rounded-[7px] bg-warn-bg px-[9px] py-[3px] font-semibold text-warn">
          {part.text}
        </mark>
      );
    }
    if (part.kind === "filled") return <strong key={index}>{part.text}</strong>;
    return part.text;
  });
}

/** A section's text as paragraphs and numbered lists. Always plain text, never HTML. */
export function ProposalBody({ body, details }: { body: string; details: ProposalDetails }) {
  return splitBody(body).map((block, index) =>
    block.kind === "list" ? (
      <ol key={index} className="flex flex-col gap-2.5 text-base leading-normal">
        {block.items.map((item, position) => (
          <li key={position} className="flex gap-3">
            <span className="flex size-[26px] flex-none items-center justify-center rounded-lg bg-subtle text-sm font-bold">
              {position + 1}
            </span>
            <span className="min-w-0 wrap-anywhere">
              <FilledText text={item} details={details} />
            </span>
          </li>
        ))}
      </ol>
    ) : (
      <p key={index} className="max-w-[66ch] text-base leading-[1.65] wrap-anywhere whitespace-pre-line">
        <FilledText text={block.text} details={details} />
      </p>
    ),
  );
}
