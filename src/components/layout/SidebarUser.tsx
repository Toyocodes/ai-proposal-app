"use client";

import { Icon } from "@/components/ui/Icon";
import { useLogout } from "@/hooks/logout/useLogout";
import { ROLE_LABEL } from "@/lib/auth/roles";
import type { CurrentUser } from "@/types/user";

const avatarColour = { salesperson: "bg-[#ffc84a]", manager: "bg-[#8cc8ff]", admin: "bg-[#cdb8ff]" };

function initials(name: string) {
  const words = name.trim().split(/\s+/);
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (words[0][0] + last).toUpperCase();
}

export function SidebarUser({ user }: { user: Pick<CurrentUser, "fullName" | "role"> }) {
  const logout = useLogout();
  return (
    <div className="flex flex-col gap-2">
      {logout.error && (
        <p role="alert" className="px-1 text-[13px]">
          You&apos;re still logged in. {logout.error.message}
        </p>
      )}
      <div className="flex items-center gap-[11px] px-1">
        <span
          aria-hidden="true"
          className={`flex size-10 flex-none items-center justify-center rounded-xl text-sm font-bold text-lime-ink ${avatarColour[user.role]}`}
        >
          {initials(user.fullName)}
        </span>
        <span className="flex min-w-0 flex-col text-sm font-semibold">
          <span className="wrap-anywhere">{user.fullName}</span>
          <span className="text-[13px] font-normal text-rail-muted">{ROLE_LABEL[user.role]}</span>
        </span>
        <button
          type="button"
          aria-label="Log out"
          title="Log out"
          disabled={logout.isPending || logout.isSuccess}
          onClick={() => logout.mutate()}
          className="ml-auto flex size-11 flex-none items-center justify-center rounded-xl text-rail-muted enabled:hover:text-white disabled:opacity-60"
        >
          <Icon name="logout" size={18} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}
