import { redirect } from "next/navigation";
import { requirePageUser } from "@/lib/auth/requirePageRole";
import { HOME_FOR_ROLE } from "@/lib/auth/roles";

export default async function HomePage() {
  const user = await requirePageUser();
  redirect(HOME_FOR_ROLE[user.role]);
}
