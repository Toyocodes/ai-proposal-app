import { firstName } from "@/lib/format/names";
import type { Notice } from "@/types/review";
import { describeNotices } from "./describeNotices";

/** Whether a manager who can decide knows about a submitted proposal. The panel and the list both use this. */
export function describeWaiting(notices: Notice[], problem: string | null) {
  const { allTold, sentence, detail } = describeNotices(notices, "manager");
  const noManager = problem === "no_manager";
  // Whoever was emailed can't approve any more, so having told them no longer counts.
  const managerLeft = problem === "manager_left";
  return {
    isTold: allTold && !noManager && !managerLeft,
    noManager,
    managerLeft,
    someTold: !noManager && !managerLeft && notices.some(({ state }) => state === "sent"),
    who: notices.length === 1 ? firstName(notices[0].name) : "a manager",
    sentence,
    detail,
  };
}
