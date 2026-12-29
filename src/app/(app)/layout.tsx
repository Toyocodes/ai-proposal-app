import { Sidebar } from "@/components/layout/Sidebar";
import { requirePageUser } from "@/lib/auth/requirePageRole";

/** Shared frame for logged-in pages. Each page also checks its own role. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  return (
    <div className="flex min-h-screen flex-col min-[861px]:flex-row">
      <Sidebar user={user} />
      <main className="box-border flex min-w-0 flex-1 flex-col gap-6 px-[clamp(16px,3vw,40px)] pt-8 pb-10 min-[861px]:flex-[999_1_560px]">
        {children}
      </main>
    </div>
  );
}
