export type Role =
  | "super_admin"
  | "auditor"
  | "org_admin"
  | "team_lead"
  | "agent";
  
export type User = {
  id: string;
  organizationId: string | null;
  name: string;
  email: string;
  avatar: string;
  role: Role;
  active: boolean;
};

