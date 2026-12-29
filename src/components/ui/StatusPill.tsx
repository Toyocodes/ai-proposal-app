import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import { tones, type Tone } from "./tones";

type StatusPillProps = { tone: Tone; icon?: IconName; children: ReactNode };

export function StatusPill({ tone, icon, children }: StatusPillProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-[11px] py-[5px] text-[13px] font-semibold whitespace-nowrap ${tones[tone]}`}
    >
      {icon && <Icon name={icon} size={13} strokeWidth={2} />}
      <span>{children}</span>
    </span>
  );
}
