"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TechnicalDetails } from "@/components/ui/TechnicalDetails";
import { formatMoment } from "@/lib/format/dates";
import type { ActivityEntry } from "@/types/proposal";

const SHOWN_AT_FIRST = 5;
const DOTS = { info: "bg-control-line", warning: "bg-warn", error: "bg-bad" };

/** "Draft written by Claude: 2 details missing" shows as a title with the rest on the line below. */
function splitMessage({ message, level }: ActivityEntry) {
  const at = level === "error" ? -1 : message.indexOf(": ");
  return at < 0 ? { title: message, more: "" } : { title: message.slice(0, at), more: message.slice(at + 2) };
}

/** Every step so far, newest first: what happened, who did it, when, and any exact error. */
export function ActivityList({ activity }: { activity: ActivityEntry[] }) {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? activity : activity.slice(0, SHOWN_AT_FIRST);
  return (
    <Card title="Activity">
      <ol className="flex flex-col gap-3.5">
        {shown.map((entry) => {
          const { title, more } = splitMessage(entry);
          const dot = more.includes("missing") || more.includes("to check") ? "warning" : entry.level;
          return (
            <li key={entry.id} className="flex gap-3 text-sm leading-[1.45]">
              <span aria-hidden="true" className={`mt-[5px] size-2.5 flex-none rounded-full ${DOTS[dot]}`} />
              <div className="min-w-0 wrap-anywhere">
                <strong className="font-semibold">{title}</strong>
                <div className="text-[13px] text-muted">
                  {[more, entry.actorName, formatMoment(entry.at)].filter(Boolean).join(", ")}
                </div>
                {entry.detail && <TechnicalDetails>{entry.detail}</TechnicalDetails>}
              </div>
            </li>
          );
        })}
      </ol>
      {activity.length > SHOWN_AT_FIRST && (
        <Button variant="subtle" size="small" className="self-start" onClick={() => setShowAll(!showAll)}>
          {showAll ? "Show fewer" : `Show all ${activity.length}`}
        </Button>
      )}
    </Card>
  );
}
