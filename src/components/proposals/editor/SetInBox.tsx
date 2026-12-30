import { Button } from "@/components/ui/Button";
import { setInBox, type SplitRequest } from "@/lib/proposals/boxRequests";
import { VALUE_BOXES, type BoxSection } from "@/lib/proposals/sentence";

type SetInBoxProps = {
  request: SplitRequest;
  locked: boolean;
  onOpenBox: (box: BoxSection) => void;
  onSendRest: () => void;
};

/** Shown instead of asking Claude to change the price or timeline. */
export function SetInBox({ request: { boxes, rest }, locked, onOpenBox, onSendRest }: SetInBoxProps) {
  return (
    <div role="status" className="flex flex-col gap-3 rounded-[14px] bg-info-bg p-4 text-[15px] leading-normal text-info">
      {boxes.map((box) => (
        <p key={box} className="font-semibold">
          {setInBox(box)}
        </p>
      ))}
      {rest && <p className="text-sm wrap-anywhere">Claude can still do the rest: “{rest}”</p>}
      <div className="flex flex-wrap gap-2">
        {boxes.map((box) => (
          <Button key={box} size="small" disabled={locked} onClick={() => onOpenBox(box)}>
            Open the {VALUE_BOXES[box].label} box
          </Button>
        ))}
        {rest && (
          <Button variant="outline" size="small" className="bg-surface" disabled={locked} onClick={onSendRest}>
            Regenerate with the rest
          </Button>
        )}
      </div>
    </div>
  );
}
