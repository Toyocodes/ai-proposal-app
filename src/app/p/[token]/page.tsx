import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClientHeader } from "@/components/client-view/ClientHeader";
import { ClientSections } from "@/components/client-view/ClientSections";
import { firstName } from "@/lib/format/names";
import { loadSharedProposal } from "@/lib/share/loadSharedProposal";

export const metadata: Metadata = {
  title: "Your proposal | Koya Talent",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** What the client sees: the approved copy only, with nothing to edit and nothing internal. */
export default async function ClientPage({ params }: PageProps<"/p/[token]">) {
  const { token } = await params;
  const shared = await loadSharedProposal(token);
  if (!shared) notFound();
  const { snapshot, approvedAt } = shared;
  return (
    <div className="min-h-screen bg-surface">
      <ClientHeader token={token} proposal={{ snapshot, approvedAt }} />
      <main className="mx-auto box-border max-w-[1040px] px-[clamp(16px,4vw,40px)] pt-5 pb-12">
        <ClientSections snapshot={snapshot} />
        <p className="rounded-2xl bg-subtle px-[22px] py-[18px] text-[15px] leading-normal text-muted">
          Questions? Reply to {firstName(snapshot.salesperson_name)}&apos;s email. This link shows only this approved proposal.
        </p>
      </main>
    </div>
  );
}
