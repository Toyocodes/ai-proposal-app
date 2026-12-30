import type { Role } from "@/types/user";

const COLOURS: Record<Role, string> = { salesperson: "bg-[#ffc84a]", manager: "bg-[#8cc8ff]", admin: "bg-[#cdb8ff]" };

function initials(name: string) {
  const words = name.trim().split(/\s+/);
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (words[0][0] + last).toUpperCase();
}

/** A person's initials, coloured by role. Their name is always written beside it. */
export function Avatar({ name, role }: { name: string; role: Role }) {
  return (
    <span
      aria-hidden="true"
      className={`flex size-10 flex-none items-center justify-center rounded-xl text-sm font-bold text-lime-ink ${COLOURS[role]}`}
    >
      {initials(name)}
    </span>
  );
}
