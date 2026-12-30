"use client";

import { Icon } from "@/components/ui/Icon";
import { Avatar } from "@/components/ui/Avatar";
import { useLogout } from "@/hooks/auth/useLogout";
import { ROLE_LABEL } from "@/lib/auth/roles";
import type { CurrentUser } from "@/types/user";

export function SidebarUser({ user }: { user: Pick<CurrentUser, "fullName" | "role"> }) {
  const logout = useLogout();
  const leaving = logout.isPending || logout.isSuccess;
  return (
    <div className="flex flex-col gap-3">
      {logout.error && (
        <p role="alert" className="px-1 text-[13px]">
          You&apos;re still logged in. {logout.error.message}
        </p>
      )}
      <div className="flex items-center gap-[11px] px-1">
        <Avatar name={user.fullName} role={user.role} />
        <span className="flex min-w-0 flex-col text-sm font-semibold">
          <span className="wrap-anywhere">{user.fullName}</span>
          <span className="text-[13px] font-normal text-rail-muted">{ROLE_LABEL[user.role]}</span>
        </span>
      </div>
      <button
        type="button"
        disabled={leaving}
        aria-busy={leaving}
        onClick={() => logout.mutate()}
        className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-rail-muted text-sm font-semibold text-white enabled:hover:bg-rail-active disabled:opacity-60"
      >
        <Icon name="logout" />
        <span>{leaving ? "Logging out…" : "Log out"}</span>
      </button>
    </div>
  );
}
