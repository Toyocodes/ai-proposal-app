import { StatusPill } from "@/components/ui/StatusPill";

export function SettingsList({ settings }: { settings: { name: string; isSet: boolean }[] }) {
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {settings.map(({ name, isSet }) => (
        <li key={name} className="flex flex-wrap items-center justify-between gap-2">
          <span className="wrap-anywhere">{name}</span>
          {isSet ? (
            <StatusPill tone="ok" icon="check">
              Filled in
            </StatusPill>
          ) : (
            <StatusPill tone="warn">Missing</StatusPill>
          )}
        </li>
      ))}
    </ul>
  );
}
