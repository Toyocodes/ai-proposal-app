export const ROLES = ["salesperson", "manager", "admin"] as const;
export type Role = (typeof ROLES)[number];

export type CurrentUser = {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  isActive: boolean;
  isDemo: boolean;
};
