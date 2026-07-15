import type { Role } from '@/types/user';

export const Roles = {
	superAdmin: 'super_admin',
	auditor: 'auditor',
	orgAdmin: 'org_admin',
	teamLead: 'team_lead',
	agent: 'agent',
} as const satisfies Record<string, Role>;

export const ALL_ROLES: Role[] = [Roles.superAdmin, Roles.auditor, Roles.orgAdmin, Roles.teamLead, Roles.agent];

export const STAFF_ROLES: Role[] = [Roles.orgAdmin, Roles.teamLead, Roles.agent];

export const roleName: Record<Role, string> = {
	[Roles.superAdmin]: 'Super Admin',
	[Roles.auditor]: 'Auditor',
	[Roles.orgAdmin]: 'Organization Admin',
	[Roles.teamLead]: 'Team Lead',
	[Roles.agent]: 'Agent',
};
