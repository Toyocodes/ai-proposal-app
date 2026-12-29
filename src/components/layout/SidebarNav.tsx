"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { Role } from "@/types/user";

type NavItem = { href: string; label: string; icon: IconName };

const itemsForRole: Record<Role, NavItem[]> = {
  salesperson: [{ href: "/proposals", label: "My proposals", icon: "document" }],
  manager: [{ href: "/approvals", label: "Approvals", icon: "inbox" }],
  admin: [{ href: "/team", label: "Team", icon: "people" }],
};

export function SidebarNav({ role }: { role: Role }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-wrap gap-1 min-[861px]:flex-col">
      {itemsForRole[role].map(({ href, label, icon }) => {
        const isCurrent = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isCurrent ? "page" : undefined}
            className={`flex min-h-[46px] items-center gap-3 rounded-xl px-3.5 text-[15px] font-semibold no-underline hover:text-white ${
              isCurrent ? "bg-rail-active text-white" : "text-rail-muted"
            }`}
          >
            <Icon name={icon} size={18} strokeWidth={1.5} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
