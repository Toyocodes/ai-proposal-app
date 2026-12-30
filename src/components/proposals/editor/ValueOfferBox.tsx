import { Button } from "@/components/ui/Button";
import type { ValueOffer } from "@/lib/proposals/sentence";

type ValueOfferBoxProps = { offer: ValueOffer; mustAnswer: boolean; onYes: () => void; onNo: () => void };

/** Shown when someone types a price or timeline into the sentence instead of its box. */
export function ValueOfferBox({ offer, mustAnswer, onYes, onNo }: ValueOfferBoxProps) {
  return (
    <div role={mustAnswer ? "alert" : "status"} className="flex flex-col gap-3 rounded-[14px] bg-warn-bg p-4 text-warn">
      <p className="text-[15px] font-semibold wrap-anywhere">
        Use {offer.value} as the {offer.noun}?
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="small" aria-label={`Yes, use ${offer.value} as the ${offer.noun}`} onClick={onYes}>
          Yes
        </Button>
        <Button variant="outline" size="small" className="bg-surface" aria-label="No, leave it in the sentence" onClick={onNo}>
          No
        </Button>
      </div>
      {mustAnswer && <p className="text-sm">Choose Yes or No, then save. This keeps the {offer.noun} the same everywhere.</p>}
    </div>
  );
}
