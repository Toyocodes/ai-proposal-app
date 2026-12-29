import Link from "next/link";
import { buttonStyles } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";

export function NotFoundMessage() {
  return (
    <div className="m-auto flex w-full max-w-lg flex-col items-start gap-6 px-5 py-12">
      <span className="rounded-[20px] bg-hero px-6 py-3 font-heading text-6xl font-bold tracking-[-0.035em] text-bright-ink">
        404
      </span>
      <PageHeader
        title="Page not found"
        description="The link may be wrong, or this page may have been moved. You may also not have access to it."
      />
      {/* "/" sends each person to the home page for their role, or to login. */}
      <Link href="/" className={buttonStyles({ size: "large" })}>
        <Icon name="arrowLeft" />
        <span>Go to my home page</span>
      </Link>
    </div>
  );
}
