import { Button } from "@/components/ui/Button";
import type { Gap } from "@/lib/proposals/findGaps";

type MissingDetailsProps = { gaps: Gap[]; onFill: () => void; onGenerate: () => void };

/** Asked before Claude is called, so nobody pays for a draft they meant to finish first. */
export function MissingDetails({ gaps, onFill, onGenerate }: MissingDetailsProps) {
  const labels = gaps.map(({ label }) => label.toLowerCase()).join(", ");
  return (
    <div className="flex flex-col gap-3 rounded-[14px] bg-warn-bg p-4 text-warn">
      <p role="alert" className="text-[15px] leading-normal font-semibold">
        {gaps.length === 1 ? "1 detail is missing" : `${gaps.length} details are missing`}: {labels}. Fill{" "}
        {gaps.length === 1 ? "it" : "them"} now or generate anyway?
      </p>
      <Button onClick={onFill} autoFocus>
        {gaps.length === 1 ? "Fill it now" : "Fill them now"}
      </Button>
      <Button variant="outline" onClick={onGenerate} className="bg-surface">
        Generate anyway
      </Button>
      <p className="text-sm">If you generate now, Claude marks them as missing and never guesses.</p>
    </div>
  );
}
