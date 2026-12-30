"use client";

import { useTheme } from "@/hooks/shared/useTheme";
import type { Theme } from "@/lib/theme";
import { Icon } from "./Icon";

const options = [
  { value: "light", label: "Light", icon: "sun" },
  { value: "dark", label: "Dark", icon: "moon" },
] as const satisfies { value: Theme; label: string; icon: string }[];

/** "page" for light backgrounds, "rail" for the dark sidebar. */
const styles = {
  page: { track: "bg-subtle", on: "bg-primary text-on-primary", off: "text-muted" },
  rail: { track: "bg-rail-active", on: "bg-lime text-lime-ink", off: "text-rail-muted" },
};

export function ThemeToggle({ placement = "page" }: { placement?: keyof typeof styles }) {
  const { theme, setTheme } = useTheme();
  const style = styles[placement];

  return (
    <div role="group" aria-label="Theme" className={`flex gap-1 rounded-[14px] p-1 ${style.track}`}>
      {options.map(({ value, label, icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => setTheme(value)}
          className={`flex min-h-11 flex-1 items-center justify-center gap-[7px] rounded-[10px] px-3.5 text-[13px] font-semibold ${
            theme === value ? style.on : style.off
          }`}
        >
          <Icon name={icon} size={15} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
