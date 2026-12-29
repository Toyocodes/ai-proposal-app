import type { FactCheck } from "@/types/proposal";

export function FactChecks({ checks }: { checks: FactCheck[] }) {
  if (checks.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2 rounded-[14px] bg-warn-bg p-4 text-sm leading-normal text-warn">
      {checks.map(({ text, reason }) => (
        <li key={text} className="wrap-anywhere">
          <strong>Check this: “{text}”.</strong> {reason}
        </li>
      ))}
    </ul>
  );
}
