import "server-only";
import { redirect } from "next/navigation";
import type { CurrentUser, Role } from "@/types/user";
import { getCurrentUser } from "./getCurrentUser";
import { HOME_FOR_ROLE } from "./roles";

/** For pages: anyone without an active account goes to login, which explains why. */
export async function requirePageUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user?.isActive) redirect("/login");
  return user;
}

/** Call at the top of every page. Someone with another role goes to their own home page. */
export async function requirePageRole(...allowed: Role[]): Promise<CurrentUser> {
  const user = await requirePageUser();
  if (!allowed.includes(user.role)) redirect(HOME_FOR_ROLE[user.role]);
  return user;
}
