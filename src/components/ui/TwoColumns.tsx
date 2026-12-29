import type { ReactNode } from "react";

/** Main content with a side panel. On narrow screens `sideFirst` puts the panel on top. */
export function TwoColumns({ side, sideFirst, children }: { side: ReactNode; sideFirst?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start gap-5">
      <div className="flex min-w-0 flex-[999_1_min(480px,100%)] flex-col gap-5">{children}</div>
      <aside className={`flex min-w-0 flex-[1_1_280px] flex-col gap-5 ${sideFirst ? "max-[860px]:order-first" : ""}`}>
        {side}
      </aside>
    </div>
  );
}
