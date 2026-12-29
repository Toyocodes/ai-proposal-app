import type { Role } from "@/types/user";

export const HOME_FOR_ROLE: Record<Role, string> = {
  salesperson: "/proposals",
  manager: "/approvals",
  admin: "/team",
};

export const ROLE_LABEL: Record<Role, string> = {
  salesperson: "Salesperson",
  manager: "Manager",
  admin: "Admin",
};
