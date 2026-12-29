"use client";

import { Button } from "@/components/ui/Button";
import { ErrorNotice } from "@/components/ui/ErrorNotice";
import { useConfirmCheck } from "@/hooks/confirm-check/useConfirmCheck";
import type { ProposalSection } from "@/types/proposal";

type FactChecksProps = { proposalId: string; section: ProposalSection; locked: boolean };

/** Things Claude wrote that aren't in the notes. Each one is edited out, or confirmed by a person. */
export function FactChecks({ proposalId, section, locked }: FactChecksProps) {
  const confirm = useConfirmCheck(proposalId, section.key);
  if (section.checks.length === 0) return null;
  return (
    <div className="flex flex-col gap-3 rounded-[14px] bg-warn-bg p-4 text-sm leading-normal text-warn">
      <ul className="flex flex-col gap-3">
        {section.checks.map(({ text, reason }) => (
          <li key={text} className="flex flex-wrap items-center justify-between gap-3 wrap-anywhere">
            <span className="min-w-0 flex-[1_1_240px]">
              <strong>Check this: “{text}”.</strong> {reason}
            </span>
            <Button
              variant="outline"
              size="small"
              className="bg-surface"
              disabled={locked || confirm.isPending}
              busy={confirm.isPending && confirm.variables === text}
              busyLabel="Saving…"
              onClick={() => confirm.mutate(text)}
            >
              I&apos;ve checked this
            </Button>
          </li>
        ))}
      </ul>
      <ErrorNotice error={confirm.error} />
    </div>
  );
}
