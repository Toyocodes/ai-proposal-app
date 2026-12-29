"use client";

import { Icon, type IconName } from "@/components/ui/Icon";
import { tones, type Tone } from "@/components/ui/tones";
import type { Role } from "@/types/user";

const options: { role: Role; description: string; icon: IconName; tone: Tone }[] = [
  { role: "salesperson", description: "Create and edit proposals", icon: "pencil", tone: "warn" },
  { role: "manager", description: "Review and approve proposals", icon: "check", tone: "ok" },
  { role: "admin", description: "Manage the team", icon: "people", tone: "info" },
];

type DemoLoginButtonsProps = { busyRole: Role | null; disabled: boolean; onChoose: (role: Role) => void };

export function DemoLoginButtons({ busyRole, disabled, onChoose }: DemoLoginButtonsProps) {
  return (
    <div className="flex flex-col gap-2.5">
      {options.map(({ role, description, icon, tone }) => (
        <button
          key={role}
          type="button"
          disabled={disabled}
          aria-busy={busyRole === role}
          onClick={() => onChoose(role)}
          className="flex min-h-16 items-center gap-3 rounded-[14px] border border-control-line px-3.5 py-2.5 text-left transition-transform duration-150 enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
        >
          <span className={`flex size-[38px] flex-none items-center justify-center rounded-[11px] ${tones[tone]}`}>
            <Icon name={icon} size={18} />
          </span>
          <span className="flex flex-col text-[15px] font-semibold">
            <span>{busyRole === role ? "Logging in…" : `Log in as demo ${role}`}</span>
            <span className="text-[13px] font-normal text-muted">{description}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
