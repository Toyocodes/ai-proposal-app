import Link from "next/link";
import { Icon } from "./Icon";

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-6 items-center gap-[7px] self-start text-sm font-semibold no-underline"
    >
      <Icon name="arrowLeft" size={15} />
      <span>{children}</span>
    </Link>
  );
}
