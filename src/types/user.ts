export type Role = 'super_admin' | 'auditor' | 'org_admin' | 'team_lead' | 'agent';

export type User = {
	id: string;
	organizationId: string | null;
	name: string;
	email: string;
	avatar: string;
	role: Role;
	active: boolean;
};

export type Permission =
	| 'tickets:view'
	| 'tickets:view_all_in_org'
	| 'tickets:create'
	| 'tickets:edit'
	| 'tickets:assign'
	| 'tickets:delete'
	| 'staff:view'
	| 'staff:manage'
	| 'organizations:view'
	| 'organizations:manage'
	| 'analytics:view'
	| 'permissions:manage';

export type RolePermissions = Record<Role, Record<Permission, boolean>>;
