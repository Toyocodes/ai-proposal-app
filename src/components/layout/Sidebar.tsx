import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HOME_FOR_ROLE } from "@/lib/auth/roles";
import type { CurrentUser } from "@/types/user";
import { SidebarNav } from "./SidebarNav";
import { SidebarUser } from "./SidebarUser";

export function Sidebar({ user }: { user: CurrentUser }) {
  return (
    <aside className="box-border flex flex-none flex-col gap-3.5 bg-rail p-4 text-white min-[861px]:flex-[1_1_240px] min-[861px]:gap-6 min-[861px]:px-4 min-[861px]:pt-6 min-[861px]:pb-5">
      <Link href={HOME_FOR_ROLE[user.role]} className="px-1.5 text-white no-underline hover:text-white">
        <Logo />
      </Link>
      {user.role === "salesperson" && (
        <Link href="/proposals/new" className={`${buttonStyles({ variant: "lime" })} hover:text-lime-ink`}>
          <Icon name="plus" />
          <span>New proposal</span>
        </Link>
      )}
      <SidebarNav role={user.role} />
      <div className="mt-auto flex flex-col gap-4">
        <ThemeToggle placement="rail" />
        {/* Only what the screen needs goes to the browser. */}
        <SidebarUser user={{ fullName: user.fullName, role: user.role }} />
      </div>
    </aside>
  );
}
